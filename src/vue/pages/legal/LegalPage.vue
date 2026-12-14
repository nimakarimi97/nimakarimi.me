<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { LEGAL } from '../../../composables/legal.js'
import LegalLinks from '../../components/LegalLinks.vue'

const route = useRoute()

const doc = computed(() => route.meta.legalDoc)

const mailto = `mailto:${LEGAL.contactEmail}`
</script>

<template>
  <div class="legal-page">
    <main class="legal-content">
      <router-link to="/" class="legal-back">
        ← {{ LEGAL.site }}
      </router-link>

      <!-- ───────────────────────── PRIVACY ───────────────────────── -->
      <article v-if="doc === 'privacy'">
        <h1>Privacy Policy</h1>
        <p class="legal-updated">
          Last updated: {{ LEGAL.lastUpdated }}
        </p>

        <p>
          This policy explains what personal data {{ LEGAL.site }} (operated by {{ LEGAL.ownerName }}, "I") collects,
          why, and which third parties receive it. Contact: <a :href="mailto">{{ LEGAL.contactEmail }}</a>.
        </p>

        <h2>1. Browser storage</h2>
        <p>
          This site has no user accounts. It uses your browser's <code>localStorage</code> for preferences,
          navigation state, dismissed notices and data saved when you use optional features. You can clear it in
          your browser settings. Third-party services may use their own storage; see their privacy notices.
        </p>

        <h2>2. Third parties that receive data</h2>
        <table class="legal-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>When</th>
              <th>Data sent</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>GitHub Pages (GitHub, Inc.) — hosting</td>
              <td>Every page load</td>
              <td>IP address, browser user agent, requested URL (standard server logs)</td>
            </tr>
            <tr>
              <td>Simple Analytics B.V. — privacy-first analytics</td>
              <td>Every page load</td>
              <td>Page URL, referrer, browser/device type, screen size, time zone. No cookies; IP addresses are not stored; no visitor profiles.</td>
            </tr>
            <tr>
              <td>Cal.com, Inc. — meeting scheduler</td>
              <td>When the Contact section is shown (embedded booking calendar)</td>
              <td>IP address and browser details on load; name, email and any notes you enter if you book a meeting</td>
            </tr>
            <tr>
              <td>Web3Forms — form delivery</td>
              <td>When you submit the form on /partners</td>
              <td>Name, business category, city, Instagram/website, phone, email, message; delivered to my inbox by email</td>
            </tr>
            <tr>
              <td>WhatsApp (Meta Platforms)</td>
              <td>Only when you click a WhatsApp button</td>
              <td>Opens WhatsApp with a pre-filled message (may include what you typed in the form). Nothing is sent until you press send in WhatsApp.</td>
            </tr>
            <tr>
              <td>Instagram (Meta Platforms)</td>
              <td>When you use features that connect to Instagram</td>
              <td>Requests and account data associated with the features you choose to use.</td>
            </tr>
            <tr>
              <td>wsrv.nl — image proxy</td>
              <td>When proxied profile pictures are displayed</td>
              <td>Image URLs, plus your IP address and browser details</td>
            </tr>
            <tr>
              <td>Cloudflare Workers and video downloader backend (if configured)</td>
              <td>When you use /downloader</td>
              <td>The video URL and quality you submit; the backend fetches the video from the relevant platform</td>
            </tr>
          </tbody>
        </table>
        <p>
          Links to LinkedIn, GitHub, YouTube and Notion take you to those services; their own privacy
          policies apply once you are there.
        </p>

        <h2>3. Why I process data (legal basis)</h2>
        <ul>
          <li>Form submissions: to reply to your request (steps prior to a contract / legitimate interest).</li>
          <li>Hosting and Simple Analytics: legitimate interest in operating and improving the site.</li>
        </ul>

        <h2>4. Retention</h2>
        <p>
          Form submissions are retained for as long as needed to handle the inquiry and any resulting collaboration,
          taking applicable legal obligations into account. Contact me for details about retention or to request deletion.
          Service providers may retain data according to their own policies.
        </p>

        <h2>5. International transfers</h2>
        <p>
          Some providers may process personal data outside the European Economic Area. Contact me for information
          about the destinations and applicable transfer safeguards.
        </p>

        <h2>6. Your rights</h2>
        <p>
          Under the GDPR, where applicable, you may request access, correction, erasure, restriction or portability,
          object to processing, or withdraw consent where processing relies on it. To exercise your rights, email
          <a :href="mailto">{{ LEGAL.contactEmail }}</a>. You can also lodge a complaint with a supervisory authority,
          including Italy's <a href="https://www.garanteprivacy.it/">Garante per la protezione dei dati personali</a>.
        </p>

        <h2>7. Changes</h2>
        <p>Material changes will be reflected on this page with a new "last updated" date.</p>
      </article>

      <!-- ───────────────────────── TERMS ───────────────────────── -->
      <article v-else-if="doc === 'terms'">
        <h1>Terms of Use</h1>
        <p class="legal-updated">
          Last updated: {{ LEGAL.lastUpdated }}
        </p>

        <p>By using {{ LEGAL.site }} you agree to these terms. If you do not agree, please do not use the site.</p>

        <h2>1. Content</h2>
        <p>
          Unless stated otherwise, text, images and code on this site are © {{ LEGAL.ownerName }}. Third-party logos and
          trademarks belong to their respective owners and are used for identification only.
        </p>

        <h2>2. Tools</h2>
        <p>
          These tools are provided free, "as is", for personal use. You are solely responsible for how you use them.
          Only download or process content that you own or have permission to use, and comply with the terms of
          service of the platforms involved (Instagram, YouTube, etc.). Do not use them to infringe copyright or
          anyone's privacy.
        </p>

        <h2>3. Copyright complaints</h2>
        <p>
          See the
          <router-link to="/copyright">
            Copyright
          </router-link>.
        </p>

        <h2>4. No warranty; limitation of liability</h2>
        <p>
          The site and tools are provided without warranties of any kind. To the maximum extent permitted by law, I am
          not liable for any indirect, incidental or consequential damages arising from your use of the site or tools.
        </p>

        <h2>5. Contact</h2>
        <p><a :href="mailto">{{ LEGAL.contactEmail }}</a></p>
      </article>

      <!-- ───────────────────────── COPYRIGHT ───────────────────────── -->
      <article v-else-if="doc === 'copyright'">
        <h1>Copyright</h1>
        <p class="legal-updated">
          Last updated: {{ LEGAL.lastUpdated }}
        </p>

        <p>
          If you believe content on this site infringes your copyright, please email
          <a :href="mailto">{{ LEGAL.contactEmail }}</a> with a description of the work, the location of the
          material, and your contact details.
        </p>
        <p>
          Use the video downloader only for content you own or have permission to download; see the
          <router-link to="/terms">
            Terms of Use
          </router-link>.
        </p>
      </article>

      <footer class="legal-footer">
        <LegalLinks />
      </footer>
    </main>
  </div>
</template>

<style scoped>
.legal-page {
  min-height: 100vh;
  background: #f8f9fa;
  color: #212529;
  font-family: 'Lato', sans-serif;
}

.legal-content {
  max-width: 820px;
  margin: 0 auto;
  padding: 3rem 1.25rem 4rem;
  line-height: 1.65;
}

.legal-back {
  display: inline-block;
  margin-bottom: 1.5rem;
  color: #495057;
}

h1 {
  font-weight: 700;
  font-size: 2rem;
}

h2 {
  margin-top: 2rem;
  font-size: 1.2rem;
  font-weight: 700;
}

.legal-updated {
  color: #6c757d;
  font-size: 0.875rem;
}

.legal-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.legal-table th,
.legal-table td {
  padding: 0.5rem;
  border: 1px solid #dee2e6;
  vertical-align: top;
  text-align: left;
}

.legal-footer {
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid #dee2e6;
}
</style>
