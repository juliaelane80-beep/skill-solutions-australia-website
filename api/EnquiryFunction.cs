using System.Text.Json;
using System.Text.RegularExpressions;
using Azure;
using Azure.Communication.Email;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;

namespace api;

/// <summary>
/// Receives website enquiries and emails them to the business inbox using Azure Communication Services.
/// Success is only reported when the email service confirms the send, so the site never shows a fake confirmation.
/// Settings: ACS_CONNECTION_STRING, ENQUIRY_FROM_ADDRESS, and optionally ENQUIRY_TO_ADDRESS.
/// </summary>
public class EnquiryFunction
{
    private const string DefaultRecipient = "julia.lane@skillssolutionsaustralia.com.au";
    private static readonly TimeSpan SendTimeout = TimeSpan.FromSeconds(30);
    private static readonly Regex EmailRegex = new(@"^[^\s@]+@[^\s@]+\.[^\s@]+$", RegexOptions.Compiled);
    private static readonly Regex PhoneRegex = new(@"^[+\d][\d\s()\-]{5,}$", RegexOptions.Compiled);

    /// <summary>Allowed service values and their display labels. Must match the site's enquiry form.</summary>
    private static readonly Dictionary<string, string> Services = new()
    {
        ["career-support"] = "Job seeker: Career Support",
        ["job-search-coaching"] = "Job seeker: Job Search & Career Coaching",
        ["individual-coaching"] = "Job seeker: Individual Career Coaching",
        ["internship-coaching"] = "Job seeker: Internship Placement & Coaching",
        ["international-coaching"] = "Job seeker: International Career Coaching",
        ["employer"] = "Employer: Workforce Needs",
        ["recruitment"] = "Employer: Recruitment & Talent Sourcing",
        ["internship-hosting"] = "Employer: Internship Hosting",
        ["labour-hire"] = "Employer: Contract & Labour Hire",
        ["other"] = "Other enquiry",
    };

    private const int MinimumFillMs = 3000;
    private readonly ILogger<EnquiryFunction> _logger;

    public EnquiryFunction(ILogger<EnquiryFunction> logger) => _logger = logger;

    /// <summary>Validates and forwards an enquiry.</summary>
    [Function("enquiry")]
    public async Task<IActionResult> Run([HttpTrigger(AuthorizationLevel.Anonymous, "post", Route = "enquiry")] HttpRequest req)
    {
        EnquiryRequest? body;
        try
        {
            body = await JsonSerializer.DeserializeAsync<EnquiryRequest>(req.Body, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
        catch (JsonException)
        {
            return Fail(400, "Your enquiry could not be read.");
        }

        if (body is null) return Fail(400, "Your enquiry could not be read.");

        // Spam traps: a hidden field real users never fill, and forms submitted faster than a person can type.
        // Respond as success so bots learn nothing, but deliver nothing.
        if (!string.IsNullOrEmpty(body.Website) || body.ElapsedMs < MinimumFillMs)
        {
            _logger.LogWarning("Enquiry discarded by spam checks.");
            return new OkObjectResult(new { success = true });
        }

        var name = (body.Name ?? "").Trim();
        var email = (body.Email ?? "").Trim();
        var phone = (body.Phone ?? "").Trim();
        var organisation = (body.Organisation ?? "").Trim();
        var message = (body.Message ?? "").Trim();
        var service = (body.Service ?? "").Trim();

        if (name.Length is 0 or > 100) return Fail(400, "Please enter your name.");
        if (email.Length > 200 || !EmailRegex.IsMatch(email)) return Fail(400, "Please enter a valid email address.");
        if (phone.Length > 0 && (phone.Length > 30 || !PhoneRegex.IsMatch(phone))) return Fail(400, "Please enter a valid phone number.");
        if (organisation.Length > 150) return Fail(400, "Organisation name is too long.");
        if (message.Length is < 10 or > 2000) return Fail(400, "Please tell us a little about what you need.");
        if (!Services.TryGetValue(service, out var serviceLabel)) return Fail(400, "Please choose what your enquiry is about.");

        var connectionString = Environment.GetEnvironmentVariable("ACS_CONNECTION_STRING");
        var sender = Environment.GetEnvironmentVariable("ENQUIRY_FROM_ADDRESS");
        var recipient = Environment.GetEnvironmentVariable("ENQUIRY_TO_ADDRESS");
        if (string.IsNullOrWhiteSpace(recipient)) recipient = DefaultRecipient;
        if (string.IsNullOrWhiteSpace(connectionString) || string.IsNullOrWhiteSpace(sender))
        {
            _logger.LogError("ACS_CONNECTION_STRING or ENQUIRY_FROM_ADDRESS is not configured.");
            return Fail(500, "We could not send your enquiry right now.");
        }

        var singleLineName = Regex.Replace(name, @"\s+", " ");
        var lines = new List<string>
        {
            "New enquiry from the Skills Solutions Australia website.",
            "",
            $"Topic: {serviceLabel}",
            $"Name: {singleLineName}",
            $"Email: {email}",
        };
        if (phone.Length > 0) lines.Add($"Phone: {phone}");
        if (organisation.Length > 0) lines.Add($"Organisation: {organisation}");
        lines.AddRange(new[] { "", "Message:", message, "", "Reply to this email to respond to the enquirer." });

        var mail = new EmailMessage(
            sender,
            new EmailRecipients(new[] { new EmailAddress(recipient) }),
            new EmailContent($"Website enquiry – {serviceLabel}") { PlainText = string.Join("\n", lines) });
        // Plain text only, and the visitor is the reply-to (never the sender, which would look spoofed).
        mail.ReplyTo.Add(new EmailAddress(email, singleLineName));

        try
        {
            using var timeout = new CancellationTokenSource(SendTimeout);
            var operation = await new EmailClient(connectionString).SendAsync(WaitUntil.Completed, mail, timeout.Token);
            if (operation.Value.Status != EmailSendStatus.Succeeded)
            {
                _logger.LogError("Enquiry email was not sent: {Status}", operation.Value.Status);
                return Fail(502, "We could not send your enquiry right now.");
            }
        }
        catch (Exception ex) when (ex is RequestFailedException or OperationCanceledException or FormatException or ArgumentException or InvalidOperationException)
        {
            _logger.LogError(ex, "Enquiry email failed.");
            return Fail(502, "We could not send your enquiry right now.");
        }

        return new OkObjectResult(new { success = true });
    }

    private static IActionResult Fail(int status, string error) =>
        new ObjectResult(new { success = false, error }) { StatusCode = status };

    /// <summary>Enquiry payload sent by the site's contact form.</summary>
    public class EnquiryRequest
    {
        public string? Service { get; set; }
        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Organisation { get; set; }
        public string? Message { get; set; }
        /// <summary>Honeypot. Must stay empty.</summary>
        public string? Website { get; set; }
        public long ElapsedMs { get; set; }
    }
}
