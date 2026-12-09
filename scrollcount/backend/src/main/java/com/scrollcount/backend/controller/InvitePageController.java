package com.scrollcount.backend.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public landing page for WhatsApp invite links (https://brainuse.onrender.com/invite/{code}).
 * Opens the installed Brainuse app via deep link or displays the invite code to copy/enter.
 */
@RestController
public class InvitePageController {

    @GetMapping(value = "/invite/{code}", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> invitePage(@PathVariable String code) {
        String safeCode = code.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        String deepLink = "brainuse://invite/" + safeCode;

        String html = """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>Brainuse Battle Invite</title>
                  <style>
                    body {
                      margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                      background: #000; color: #fff; display: flex; align-items: center;
                      justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box;
                    }
                    .card {
                      background: #121212; border: 1px solid #262626; border-radius: 22px;
                      padding: 28px 24px; max-width: 360px; width: 100%%; text-align: center;
                    }
                    h1 { margin: 0 0 8px; font-size: 24px; }
                    p { color: #9E9E9E; font-size: 14px; line-height: 1.5; margin: 0 0 20px; }
                    .code {
                      background: #1B1B1B; border: 1px dashed #FA8572; color: #FA8572;
                      font-family: monospace; font-size: 26px; font-weight: 800; letter-spacing: 3px;
                      padding: 14px; border-radius: 14px; margin-bottom: 20px;
                    }
                    a.btn {
                      display: block; background: #FA8572; color: #000; text-decoration: none;
                      font-weight: 800; padding: 14px; border-radius: 14px; font-size: 15px;
                    }
                  </style>
                  <script>
                    window.onload = function() {
                      setTimeout(function() { window.location.href = "%s"; }, 150);
                    };
                  </script>
                </head>
                <body>
                  <div class="card">
                    <h1>Brainuse Battle Invite</h1>
                    <p>You've been challenged to a Reels Battle! Open Brainuse and enter this invite code:</p>
                    <div class="code">%s</div>
                    <a class="btn" href="%s">Open in Brainuse</a>
                  </div>
                </body>
                </html>
                """.formatted(deepLink, safeCode, deepLink);

        return ResponseEntity.ok(html);
    }
}
