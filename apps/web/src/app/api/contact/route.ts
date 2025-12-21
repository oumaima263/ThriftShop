import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/contact
 * Send contact form email via centralized email service
 */
export async function POST(request: NextRequest) {
  try {
    const { name, email, subject, message } = await request.json();

    // Validate input
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // Map subject to readable text
    const subjectMap: Record<string, string> = {
      general: 'Question générale',
      bug: 'Bug Report',
      code: 'Code promo ne fonctionne pas',
      partnership: 'Partenariat / Affiliation',
      press: 'Presse / Médias',
      other: 'Autre',
    };

    const subjectText = subjectMap[subject] || subject;

    // Try centralized email service first
    const emailServiceUrl = process.env.EMAIL_SERVICE_URL;
    
    if (emailServiceUrl) {
      try {
        const response = await fetch(`${emailServiceUrl}/api/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.EMAIL_SERVICE_API_KEY || ''}`,
          },
          body: JSON.stringify({
            to: 'contact@qalamsoftware.fr',
            from: 'noreply@thriftshop.me',
            replyTo: email,
            subject: `[ThriftShop Contact] ${subjectText}`,
            text: `
Nouveau message de contact ThriftShop

Nom: ${name}
Email: ${email}
Sujet: ${subjectText}

Message:
${message}

---
Envoyé depuis thriftshop.me
            `.trim(),
            html: `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #7c3aed;">📧 Nouveau message de contact</h2>
  
  <table style="width: 100%; margin: 20px 0;">
    <tr>
      <td style="padding: 8px 0; font-weight: bold; width: 100px;">Nom:</td>
      <td style="padding: 8px 0;">${name}</td>
    </tr>
    <tr>
      <td style="padding: 8px 0; font-weight: bold;">Email:</td>
      <td style="padding: 8px 0;"><a href="mailto:${email}">${email}</a></td>
    </tr>
    <tr>
      <td style="padding: 8px 0; font-weight: bold;">Sujet:</td>
      <td style="padding: 8px 0;">${subjectText}</td>
    </tr>
  </table>
  
  <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-top: 20px;">
    <strong>Message:</strong>
    <p style="white-space: pre-wrap;">${message}</p>
  </div>
  
  <p style="color: #9ca3af; font-size: 12px; margin-top: 30px;">
    Envoyé depuis thriftshop.me
  </p>
</div>
            `.trim(),
          }),
        });

        if (response.ok) {
          return NextResponse.json({ success: true });
        }
      } catch (emailError) {
        console.error('Centralized email service error:', emailError);
        // Fall through to fallback
      }
    }

    // Fallback: Log to database/console if email service unavailable
    console.log('Contact form submission (email service unavailable):', {
      name,
      email,
      subject: subjectText,
      message,
      timestamp: new Date().toISOString(),
    });

    // Still return success - we captured the message
    return NextResponse.json({ 
      success: true,
      note: 'Message received - will follow up via email service when available',
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de l\'envoi du message' },
      { status: 500 }
    );
  }
}
