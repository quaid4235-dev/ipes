import { useSettings } from '../context/SettingsContext.jsx';

export default function Privacy() {
  const { settings } = useSettings();
  return (
    <>
      <section className="page-head"><div className="container"><h1>Privacy Notice</h1></div></section>
      <section className="section"><div className="container article">
        <h2>What we collect</h2>
        <p>When you submit the admission form we collect your profile picture, full name, phone/WhatsApp number, email address, preferred study mode, selected course or preparation service, and your consent. We also record the date and time of your application and, to limit abuse of the form, a one-way hashed form of your network address.</p>
        <h2>Why we collect it</h2>
        <p>We use this information only to process your application and to contact you about it.</p>
        <h2>Who can see it</h2>
        <p>Applications and profile pictures are visible only to authorised IPES administrators after login. They are never published on this website.</p>
        <h2>Certificate verification</h2>
        <p>IPES keeps a record of each certificate it issues: the holder’s name, the course title, a certificate number, an issue date and its status. Anyone who enters a certificate’s verification number on the Verify a Certificate page can see the name, course, certificate number and issue date of that one certificate (or that it was revoked). IPES does not publish a list of certificates, and private notes are never shown.</p>
        <h2>Cookies</h2>
        <p>This site uses a session cookie needed for form security and administrator login. We do not use advertising or analytics trackers.</p>
        <h2>Contact about your data</h2>
        <p>To ask about, correct or delete your application, contact us at <a href={`mailto:${settings.email}`}>{settings.email}</a>.</p>
        <p className="post-meta">This notice describes the data this website currently collects. IPES should review it with a qualified adviser before launch.</p>
      </div></section>
    </>
  );
}
