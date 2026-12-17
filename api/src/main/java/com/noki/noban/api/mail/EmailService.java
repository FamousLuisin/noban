package com.noki.noban.api.mail;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
public class EmailService {
    private static final String BREVO_EMAIL_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

    private final RestClient restClient;
    private final String apiKey;
    private final String fromEmail;
    private final String fromName;
    private final Logger logger = LoggerFactory.getLogger(EmailService.class);

    public EmailService(
        RestClient.Builder restClientBuilder,
        @Value("${brevo.api-key:}") String apiKey,
        @Value("${email.from.address}") String fromEmail,
        @Value("${email.from.name:Noban}") String fromName
    ) {
        if (fromEmail == null || fromEmail.isBlank()) {
            throw new IllegalStateException("EMAIL_FROM_ADDRESS must be set to a sender validated in Brevo");
        }
        this.restClient = restClientBuilder.build();
        this.apiKey = apiKey;
        this.fromEmail = fromEmail;
        this.fromName = fromName;
    }

    public void sendEmailWelcome(String to, String name) {
        String safeName = escapeHtml(name);
        String htmlBody = """
            <html>
              <body style="margin:0;padding:32px 16px;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#202832;">
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;">
                  <tr>
                    <td style="padding:36px 40px 12px;text-align:center;">
                      <div style="display:inline-block;padding:8px 14px;border-radius:999px;background:#eff6ff;color:#2563eb;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Noban</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:20px 40px 40px;">
                      <h1 style="margin:0 0 16px;font-size:28px;line-height:1.3;color:#17212b;">Boas-vindas, %s!</h1>
                      <p style="margin:0 0 24px;font-size:16px;line-height:1.7;color:#52606d;">Que bom ter você por aqui. Sua conta Noban está pronta: agora você pode organizar seus projetos e acompanhar o trabalho da sua equipe.</p>
                      <div style="padding:20px 22px;border:1px solid #e8edf2;border-radius:12px;background:#f8fafc;">
                        <p style="margin:0;font-size:14px;line-height:1.7;color:#52606d;">Reúna sua equipe, acompanhe as tarefas e veja cada projeto avançar do início à conclusão.</p>
                      </div>
                      <p style="margin:28px 0 0;font-size:14px;line-height:1.6;color:#718096;">Conte com a gente,<br /><strong style="color:#17212b;">Equipe Noban</strong></p>
                    </td>
                  </tr>
                </table>
                <p style="max-width:600px;margin:16px auto 0;text-align:center;font-size:12px;line-height:1.6;color:#8793a0;">Você recebeu este e-mail porque uma conta Noban foi criada com este endereço.</p>
              </body>
            </html>
            """.formatted(safeName);
        String textBody = "Boas-vindas ao Noban, " + name + "!\n\n"
            + "Que bom ter você por aqui. Sua conta está pronta para organizar seus projetos e acompanhar o trabalho da sua equipe.\n\n"
            + "Conte com a gente,\nEquipe Noban";
        send(to, "Boas-vindas ao Noban", textBody, htmlBody);
    }

    public void sendPasswordResetEmail(String to, String resetUrl) {
        String htmlBody = """
            <html>
              <body style="margin:0;padding:32px 16px;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#202832;">
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;">
                  <tr><td style="padding:32px 40px 40px;">
                    <h1 style="margin:0 0 16px;font-size:26px;line-height:1.3;color:#17212b;">Vamos redefinir sua senha?</h1>
                    <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#52606d;">Recebemos uma solicitação para criar uma nova senha para sua conta Noban. Clique no botão abaixo para continuar.</p>
                    <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;"><tr><td style="border-radius:8px;background-color:#2563eb;">
                      <a href="%s" style="display:inline-block;padding:14px 24px;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;border-radius:8px;">Criar nova senha</a>
                    </td></tr></table>
                    <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#52606d;">Este link expira em <strong>30 minutos</strong>.</p>
                    <p style="margin:0;font-size:14px;line-height:1.6;color:#718096;">Se você não solicitou essa alteração, pode ignorar este email. Sua senha continuará a mesma.</p>
                    <hr style="border:0;border-top:1px solid #e8edf2;margin:28px 0 16px;" />
                    <p style="margin:0;font-size:12px;line-height:1.6;color:#8793a0;">Se o botão não funcionar, copie e cole este endereço no navegador:<br /><a href="%s" style="color:#2563eb;word-break:break-all;">%s</a></p>
                  </td></tr>
                </table>
                <p style="max-width:600px;margin:16px auto 0;text-align:center;font-size:12px;color:#8793a0;">Noban · Este é um email automático, por favor não responda.</p>
              </body>
            </html>
            """.formatted(escapeHtml(resetUrl), escapeHtml(resetUrl), escapeHtml(resetUrl));

        String textBody = "Recebemos uma solicitação para redefinir sua senha Noban.\n\n"
            + "Acesse este link para criar uma nova senha (expira em 30 minutos):\n" + resetUrl
            + "\n\nSe você não solicitou essa alteração, ignore este email.";
        send(to, "Redefinição de senha do Noban", textBody, htmlBody);
    }

    private void send(String to, String subject, String textBody, String htmlBody) {
        if (apiKey.isBlank()) {
            throw new IllegalStateException("BREVO_API_KEY is required to send email");
        }

        Map<String, Object> payload = Map.of(
            "sender", Map.of("email", fromEmail, "name", fromName),
            "to", List.of(Map.of("email", to)),
            "subject", subject,
            "htmlContent", htmlBody,
            "textContent", textBody
        );

        try {
            var response = restClient.post()
                .uri(BREVO_EMAIL_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .header("api-key", apiKey)
                .body(payload)
                .retrieve()
                .toEntity(Map.class);
            Object messageId = response.getBody() == null ? null : response.getBody().get("messageId");
            logger.info("Brevo accepted email to {} with messageId {}", to, messageId);
        } catch (RestClientResponseException e) {
            logger.error("Brevo rejected email to {} with status {}: {}", to, e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("Failed to send email through Brevo", e);
        } catch (RuntimeException e) {
            logger.error("Failed to send email to {} through Brevo: {}", to, e.getMessage());
            throw new RuntimeException("Failed to send email through Brevo", e);
        }
    }

    private static String escapeHtml(String value) {
        if (value == null) return "";
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace("\"", "&quot;").replace("'", "&#39;");
    }
}
