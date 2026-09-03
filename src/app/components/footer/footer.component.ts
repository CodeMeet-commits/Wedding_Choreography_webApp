import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="footer" role="contentinfo">
      <div class="container">
        <div class="footer__grid">
          <!-- Brand -->
          <div class="footer__brand">
            <h3 class="footer__logo">SANGEET SUTRA</h3>
            <p class="footer__slogan">
              Dance Every Moment.<br>
              Treasure Every Memory.
            </p>
          </div>

          <!-- Navigation -->
          <div class="footer__nav">
            <h4 class="footer__heading">Navigate</h4>
            <nav aria-label="Footer navigation">
              <ul class="footer__links">
                <li><a href="#hero">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#services">Experience</a></li>
                <li><a href="#weddings">Weddings</a></li>
                <li><a href="#gallery">Gallery</a></li>
              </ul>
            </nav>
          </div>

          <!-- Social -->
          <div class="footer__social">
            <h4 class="footer__heading">Follow</h4>
            <ul class="footer__links">
              <li>
                <a href="https://www.instagram.com/sangeetsutrabymanan?igsi=MWp5bjNkbHE5bjRpaA==" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  Instagram
                </a>
              </li>
              <li>
                <a href="https://youtube.com/@manandanceacademy8406?si=o8WsOU_eYnr9es4n" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  YouTube
                </a>
              </li>
              <li>
                <a href=" https://wa.me/918306530004" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <!-- Contact -->
          <div class="footer__contact">
            <h4 class="footer__heading">Get in Touch</h4>
            <ul class="footer__links">
              <li>
                <a href="tel:+918306530004" aria-label="Call us">+91 83065 30004</a>
              </li>
              <li>
                <a href="mailto:silverstardanceacademy0@gmail.com" aria-label="Email us">silverstardanceacademy0&#64;gmail.com</a>
              </li>
              <li>Ahmedabad, India</li>
            </ul>
          </div>
        </div>

        <!-- Bottom Bar -->
        <div class="footer__bottom">
          <p>&copy; 2026 SANGEET SUTRA. All Rights Reserved.</p>
          <p class="footer__credit">
            THREE SERVICES .
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--color-charcoal);
      padding: clamp(4rem, 8vh, 6rem) 0 2rem;
      color: rgba(247, 243, 236, 0.7);
    }

    .footer__grid {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1.5fr;
      gap: 3rem;
      padding-bottom: 3rem;
      border-bottom: 1px solid rgba(247, 243, 236, 0.1);

      @media (max-width: 768px) {
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
      }

      @media (max-width: 480px) {
        grid-template-columns: 1fr;
      }
    }

    .footer__logo {
      font-family: var(--font-serif);
      font-size: 1.5rem;
      font-weight: 500;
      letter-spacing: 0.15em;
      color: var(--color-ivory);
      margin-bottom: 1rem;
    }

    .footer__slogan {
      font-family: var(--font-serif);
      font-size: 0.95rem;
      font-style: italic;
      line-height: 1.6;
      color: var(--color-champagne);
      opacity: 0.7;
    }

    .footer__heading {
      font-family: var(--font-sans);
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--color-ivory);
      margin-bottom: 1.25rem;
    }

    .footer__links {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;

      li, a {
        font-family: var(--font-sans);
        font-size: 0.85rem;
        color: rgba(247, 243, 236, 0.5);
        transition: color 0.3s;
      }

      a:hover {
        color: var(--color-champagne);
      }
    }

    .footer__bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 2rem;
      flex-wrap: wrap;
      gap: 1rem;

      p {
        font-family: var(--font-sans);
        font-size: 0.75rem;
        color: rgba(247, 243, 236, 0.3);
        letter-spacing: 0.05em;
      }
    }

    .footer__credit {
      font-style: italic;
    }
  `],
})
export class FooterComponent { }
