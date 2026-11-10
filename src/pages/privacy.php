<?php
$page = [
    'title'       => 'Privacy Notice — Urri Group',
    'description' => 'How Urri Group uses the information you share through this website, which services help us, and the choices you have.',
];
$updated = '10 November 2026';
?>
    <section class="page-hero">
      <div class="container">
        <div class="page-hero-inner">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="./">Home</a><span aria-hidden="true">/</span>Privacy Notice</nav>
          <span class="eyebrow on-dark">Your information</span>
          <h1>Privacy Notice</h1>
          <p>What we collect through this website, why, and the choices you have.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container prose">
        <p class="muted">Last updated: <?= e($updated) ?></p>

        <h2>What we collect</h2>
        <ul>
          <li><strong>When you contact us:</strong> your name, email address and message, plus anything else you choose to give — company, phone number, business area and subject.</li>
          <li><strong>When you subscribe to updates:</strong> your email address (and your name, if you subscribe from the contact form).</li>
          <li><strong>To protect our forms from spam:</strong> your IP address and browser type, recorded with each message.</li>
          <li><strong>Cookies:</strong> a session cookie that keeps our forms secure, and analytics cookies from HubSpot that show us which pages are visited and how people find our website.</li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To reply to your enquiry and follow up about the Urri Group business it concerns.</li>
          <li>To keep a record of our conversations with customers, partners and suppliers.</li>
          <li>To send you news and updates — <strong>only if you ask for them</strong>, by subscribing or ticking the box on the contact form.</li>
          <li>To understand how our website is used, so we can improve it.</li>
        </ul>

        <h2>Services that help us</h2>
        <p>We store website messages in our own database and use these providers to process them on our behalf:</p>
        <ul>
          <li><strong>HubSpot</strong> — our customer relationship management (CRM) system and website analytics.</li>
          <li><strong>Brevo</strong> — sends our email updates to people who have subscribed.</li>
          <li>Our web hosting provider, which runs this website and its database.</li>
        </ul>
        <p>We do not sell your information.</p>

        <h2>How long we keep it</h2>
        <p>We keep your information for as long as we need it for the purposes above, or until you ask us to delete it.</p>

        <h2>Your choices</h2>
        <ul>
          <li><strong>Unsubscribe</strong> from our emails at any time using the link at the bottom of every email.</li>
          <li><strong>Access, correct or delete</strong> the information we hold about you by emailing <a data-config="email" data-fill="false" href="mailto:<?= e($SITE['email']) ?>"><?= e($SITE['email']) ?></a>.</li>
          <li><strong>Block cookies</strong> in your browser settings. Our forms will still work; analytics will not.</li>
        </ul>

        <h2>Contact</h2>
        <p>Questions about this notice? Email <a data-config="email" data-fill="false" href="mailto:<?= e($SITE['email']) ?>"><?= e($SITE['email']) ?></a> or call <a data-config="phone" data-fill="false" href="tel:<?= e($SITE['phone']) ?>"><?= e($SITE['phone']) ?></a>.</p>
      </div>
    </section>
