import { Truck } from 'lucide-react';

import {
  FaYoutube,
  FaInstagram,
  FaFacebookF,
} from 'react-icons/fa';

import './AnnouncementBar.layout.css';

export default function AnnouncementBar() {
  return (
    <div className="announcement">

      {/* ANNOUNCEMENT CONTENT */}

      <div className="announcement-content">
        <span>✦</span>

        <Truck size={17} />

        <span>Free Shipping Across India</span>

        <i />

        <span>100% Pure Silver</span>

        <i />

        <span>Easy Returns within 7 Days</span>

        <span>✦</span>
      </div>

      {/* SOCIAL MEDIA ICONS */}

      <div className="announcement-socials">

        <a
          href="https://www.youtube.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="social-soft-icon social-youtube"
          aria-label="YouTube"
          title="YouTube"
        >
          <FaYoutube size={18} />
        </a>

        <a
          href="https://www.instagram.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="social-soft-icon social-instagram"
          aria-label="Instagram"
          title="Instagram"
        >
          <FaInstagram size={18} />
        </a>

        <a
          href="https://www.facebook.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="social-soft-icon social-facebook"
          aria-label="Facebook"
          title="Facebook"
        >
          <FaFacebookF size={18} />
        </a>

      </div>
    </div>
  );
}