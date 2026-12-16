package com.noki.noban.api.mail;

import java.io.File;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service 
public class EmailService {

    private JavaMailSender mailSender;
    private String fromEmail;
    private String logoAttachmentPath;
    private Logger logger = LoggerFactory.getLogger(EmailService.class);

    public EmailService(
        JavaMailSender mailSender, 
        @Value("${spring.mail.username}") String fromEmail,
        @Value("${email.attachment.path.logo}") String logoAttachmentPath
    ) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.logoAttachmentPath = logoAttachmentPath;
    }

    public void sendEmailWelcome(String to, String name) {
        MimeMessage message = mailSender.createMimeMessage();

        try {
            MimeMessageHelper helper = new MimeMessageHelper(
                message,
                true,
                "UTF-8"
            );

            helper.setFrom(this.fromEmail);
            helper.setTo(to);
            helper.setSubject("Welcome to Noban");

            String htmlBody = String.format("""
                <html>
                    <body>
                        <h1>Welcome to Noban, %s!</h1>
                        <p>We are thrilled to have you on board.</p>
                        <img src="cid:logoImage" alt="Noban Logo"
                            style="border-radius: 8px; width: 450px;"/>
                    </body>
                </html>
                """, name);

            helper.setText(htmlBody, true);

            FileSystemResource file =
                new FileSystemResource(new File(logoAttachmentPath));

            helper.addInline("logoImage", file, "image/png");

            mailSender.send(message);

        } catch (MessagingException e) {
            logger.error("Failed to send welcome email to {}: {}", to, e.getMessage());
            throw new RuntimeException("Failed to send welcome email", e);
        }
    }

    public void sendPasswordResetEmail(String to, String resetUrl) {
        MimeMessage message = mailSender.createMimeMessage();

        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(this.fromEmail);
            helper.setTo(to);
            helper.setSubject("Redefinição de senha do Noban");

            String htmlBody = """
                <html>
                  <body style="margin:0;padding:32px 16px;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#202832;">
                    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;">
                      <tr>
                        <td style="padding:32px 40px 12px;text-align:center;">
                          <img src="cid:logoImage" alt="Noban" style="display:block;max-width:100%%;width:280px;height:auto;margin:0 auto;border-radius:8px;" />
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:20px 40px 40px;">
                          <h1 style="margin:0 0 16px;font-size:26px;line-height:1.3;color:#17212b;">Vamos redefinir sua senha?</h1>
                          <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#52606d;">Recebemos uma solicitação para criar uma nova senha para sua conta Noban. Clique no botão abaixo para continuar.</p>
                          <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                            <tr>
                              <td style="border-radius:8px;background-color:#2563eb;">
                                <a href="%s" style="display:inline-block;padding:14px 24px;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;border-radius:8px;">Criar nova senha</a>
                              </td>
                            </tr>
                          </table>
                          <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#52606d;">Este link expira em <strong>30 minutos</strong>.</p>
                          <p style="margin:0;font-size:14px;line-height:1.6;color:#718096;">Se você não solicitou essa alteração, pode ignorar este email. Sua senha continuará a mesma.</p>
                          <hr style="border:0;border-top:1px solid #e8edf2;margin:28px 0 16px;" />
                          <p style="margin:0;font-size:12px;line-height:1.6;color:#8793a0;">Se o botão não funcionar, copie e cole este endereço no navegador:<br /><a href="%s" style="color:#2563eb;word-break:break-all;">%s</a></p>
                        </td>
                      </tr>
                    </table>
                    <p style="max-width:600px;margin:16px auto 0;text-align:center;font-size:12px;color:#8793a0;">Noban · Este é um email automático, por favor não responda.</p>
                  </body>
                </html>
                """.formatted(resetUrl, resetUrl, resetUrl);

            String textBody = "Recebemos uma solicitação para redefinir sua senha Noban.\n\n"
                + "Acesse este link para criar uma nova senha (expira em 30 minutos):\n" + resetUrl
                + "\n\nSe você não solicitou essa alteração, ignore este email.";
            helper.setText(textBody, htmlBody);

            FileSystemResource logo = new FileSystemResource(new File(logoAttachmentPath));
            helper.addInline("logoImage", logo, "image/png");
            mailSender.send(message);
        } catch (MessagingException e) {
            logger.error("Failed to send password reset email to {}: {}", to, e.getMessage());
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }
}
