import { EmailService } from './src/services/email.service';

async function testEmailService() {
  const emailService = new EmailService();
  
  // Verify connection
  const isConnected = await emailService.verifyConnection();
  console.log('Email service connection:', isConnected ? 'SUCCESS' : 'FAILED');
  
  if (isConnected) {
    try {
      // Send a test email
      const info = await emailService.sendEmail(
        'henokasegdew110@gmail.com',
        'Test Email from Secure Leave System',
        'This is a test email sent from the Secure Leave System.',
        '<h1>Test Email</h1><p>This is a <strong>test email</strong> sent from the Secure Leave System.</p>'
      );
      console.log('Test email sent successfully:', info.messageId);
    } catch (error) {
      console.error('Failed to send test email:', error);
    }
  }
}

testEmailService().catch(console.error);