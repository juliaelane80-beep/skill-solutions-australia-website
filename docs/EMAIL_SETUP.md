# Enquiry email setup (Azure Communication Services)

Website enquiries are emailed straight to the business inbox. Nothing is stored in a CRM.
Until these steps are done, the contact form shows an error and sends nothing.

## 1. Create the email resources (Azure portal)

1. Create an **Email Communication Services** resource. Choose Australia as the data location.
2. Open it, then **Provision domains** -> **Add a free Azure subdomain**.
3. Open that domain and copy the **MailFrom** address (`DoNotReply@....azurecomm.net`).
4. Create a **Communication Services** resource (same data location).
5. Open it, then **Email** -> **Domains** -> **Connect domain**, and pick the domain from step 2.
6. In the same resource, open **Settings** -> **Keys** and copy the **connection string**.

## 2. Add the settings to the website

Static Web App -> **Settings** -> **Environment variables**. Add these to **Production** and to the
preview environment of the open pull request:

| Name | Value |
| --- | --- |
| `ACS_CONNECTION_STRING` | connection string from step 6 |
| `ENQUIRY_FROM_ADDRESS` | MailFrom address from step 3 |
| `ENQUIRY_TO_ADDRESS` | `julia.lane@skillssolutionsaustralia.com.au` |

## 3. Test

Send a test enquiry from the contact page and check the inbox, including Junk. If it lands in Junk,
mark it "Not junk". Replying to the email replies to the person who enquired.

## Later: send from the business domain

The free Azure subdomain has low sending limits and is more likely to be filtered as junk. To send
from `@skillssolutionsaustralia.com.au`, add it as a custom domain under **Provision domains**, create
the DNS records Azure lists, connect it, and update `ENQUIRY_FROM_ADDRESS`.
