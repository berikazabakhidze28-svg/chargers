module.exports = `
  <section class="contact-panel">
    <div class="contact-details">
      <h1 data-ka="კონტაქტი" data-en="Contact" data-ru="Контакты">კონტაქტი</h1>
      <p data-ka="ChargerX — ელექტრომობილის დამტენები თბილისში" data-en="ChargerX — EV chargers in Tbilisi" data-ru="ChargerX — зарядные устройства для электромобилей в Тбилиси">ChargerX — ელექტრომობილის დამტენები თბილისში</p>
      <div class="contact-info-list">
        <a class="contact-info-row contact-address-row" data-contact-address-link href="https://www.google.com/maps/search/?api=1&amp;query={{query}}" target="_blank" rel="noopener">
          <span class="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg></span>
          <span><strong data-ka="მისამართი" data-en="Address" data-ru="Адрес">მისამართი</strong><small data-contact-address>{{address}}</small></span>
        </a>
        <a class="contact-info-row" data-contact-phone href="tel:{{tel}}">
          <span class="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.7 15.7 0 0 0 6.6 6.6l2.2-2.2c.3-.3.8-.4 1.2-.2 1.3.5 2.7.8 4.1.8.7 0 1.3.6 1.3 1.3v3.6c0 .7-.6 1.3-1.3 1.3C10.4 22 2 13.6 2 3.3 2 2.6 2.6 2 3.3 2H7c.7 0 1.3.6 1.3 1.3 0 1.4.3 2.8.8 4.1.1.4.1.9-.2 1.2l-2.3 2.2Z"/></svg></span>
          <span><strong data-ka="ტელეფონი" data-en="Phone" data-ru="Телефон">ტელეფონი</strong><small data-contact-phone-text>{{phone}}</small></span>
        </a>
        <a class="contact-info-row" data-contact-email href="mailto:{{email}}">
          <span class="contact-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"/></svg></span>
          <span><strong data-ka="ელ-ფოსტა" data-en="Email" data-ru="Эл. почта">ელ-ფოსტა</strong><small data-contact-email-text>{{email}}</small></span>
        </a>
      </div>
      <div class="contact-socials" aria-label="სოციალური ქსელები">
        <a class="contact-social contact-social-whatsapp" data-contact-social="whatsapp" href="#" hidden target="_blank" rel="noopener" aria-label="WhatsApp"><span>WhatsApp</span></a>
        <a class="contact-social contact-social-viber" data-contact-social="viber" href="#" hidden aria-label="Viber"><span>Viber</span></a>
        <a class="contact-social contact-social-facebook" data-contact-social="facebook" href="#" hidden target="_blank" rel="noopener" aria-label="Facebook"><span>Facebook</span></a>
        <a class="contact-social contact-social-tiktok" data-contact-social="tiktok" href="#" hidden target="_blank" rel="noopener" aria-label="TikTok"><span>TikTok</span></a>
      </div>
    </div>
    <div class="contact-map-frame" data-contact-map>
      <iframe title="ChargerX-ის მდებარეობა" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
      <a class="contact-directions" data-contact-directions href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21.7 11.3-9-9a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4ZM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5L14 14.5Z"/></svg><span data-ka="მიმართულება" data-en="Directions" data-ru="Маршрут">მიმართულება</span></a>
    </div>
  </section>`;
