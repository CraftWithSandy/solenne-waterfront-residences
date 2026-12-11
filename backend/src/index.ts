import { cors } from "@elysiajs/cors";
import { Elysia, t } from "elysia";
import nodemailer from "nodemailer";

const port = Number(process.env.PORT || 3001);
const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const required = ["SMTP_HOST", "SMTP_USER", "SMTP_APP_PASSWORD", "CONTACT_TO"] as const;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}

const app = new Elysia()
  .use(cors({ origin: allowedOrigin, methods: ["POST", "GET"], allowedHeaders: ["Content-Type"] }))
  .get("/api/health", () => ({ status: "ok" }))
  .post("/api/viewings", async ({ body, set }) => {
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length) {
      set.status = 503;
      return { error: "Email service is not configured." };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_APP_PASSWORD },
    });
    const name = escapeHtml(body.name);
    const email = escapeHtml(body.email);
    const phone = escapeHtml(body.phone);
    const date = escapeHtml(body.preferredDate);
    const message = escapeHtml(body.message || "Not provided").replace(/\r?\n/g, "<br>");

    try {
      await transporter.sendMail({
        from: `Solenne Enquiries <${process.env.SMTP_USER}>`,
        to: process.env.CONTACT_TO,
        replyTo: body.email,
        subject: `Viewing request from ${body.name}`,
        text: `Name: ${body.name}\nEmail: ${body.email}\nPhone: ${body.phone}\nPreferred date: ${body.preferredDate}\n\n${body.message || "No message provided."}`,
        html: `<h2>New Solenne viewing request</h2><p><b>Name:</b> ${name}</p><p><b>Email:</b> ${email}</p><p><b>Phone:</b> ${phone}</p><p><b>Preferred date:</b> ${date}</p><p><b>Message:</b><br>${message}</p>`,
      });

      if (process.env.SEND_CONFIRMATION_EMAIL === "true") {
        await transporter.sendMail({
          from: `Solenne Residences <${process.env.SMTP_USER}>`,
          to: body.email,
          subject: "Your Solenne viewing request",
          text: `Hello ${body.name},\n\nThank you for your interest in Solenne. Our residences team will be in touch shortly about your requested date of ${body.preferredDate}.\n\nThe Solenne team`,
          html: `<p>Hello ${name},</p><p>Thank you for your interest in Solenne. Our residences team will be in touch shortly about your requested date of ${date}.</p><p>The Solenne team</p>`,
        });
      }
      return { sent: true };
    } catch (error) {
      console.error("SMTP delivery failed:", error instanceof Error ? error.message : "Unknown error");
      set.status = 502;
      return { error: "We couldn't deliver your request. Please try again later." };
    } finally {
      transporter.close();
    }
  }, {
    body: t.Object({
      name: t.String({ minLength: 1, maxLength: 100 }),
      email: t.String({ format: "email", maxLength: 254 }),
      phone: t.String({ minLength: 5, maxLength: 30 }),
      preferredDate: t.String({ minLength: 10, maxLength: 10, pattern: "^\\d{4}-\\d{2}-\\d{2}$" }),
      message: t.Optional(t.String({ maxLength: 1500 })),
    }),
  })
  .listen(port);

console.log(`Solenne contact API listening on ${app.server?.hostname}:${app.server?.port}`);