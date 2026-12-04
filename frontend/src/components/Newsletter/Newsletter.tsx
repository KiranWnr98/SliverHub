import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import './Newsletter.css';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    setShowPopup(true);
    setEmail('');
  };

  return (
    <>
      <section className="newsletter-section">
        <div>
          <span>STAY CONNECTED</span>

          <h2>A Little Silver Inspiration</h2>

          <p>
            Subscribe to hear about new collections and special offers.
          </p>
        </div>

        <form onSubmit={handleSubscribe}>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">
            Subscribe <ArrowRight size={17} />
          </button>
        </form>
      </section>

      {/* NEWSLETTER SUCCESS POPUP */}

      <AnimatePresence>
        {showPopup && (
          <motion.div
            className="newsletter-popup-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPopup(false)}
          >
            <motion.div
              className="newsletter-success-popup"
              role="dialog"
              aria-modal="true"
              aria-labelledby="newsletter-success-title"
              initial={{
                opacity: 0,
                scale: 0.8,
                y: 40,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.8,
                y: 30,
              }}
              transition={{
                type: 'spring',
                stiffness: 250,
                damping: 22,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* CLOSE BUTTON */}

              <button
                type="button"
                className="newsletter-popup-close"
                aria-label="Close popup"
                onClick={() => setShowPopup(false)}
              >
                <X size={20} />
              </button>

              {/* ANIMATED SUCCESS ICON */}

              <motion.div
                className="newsletter-success-icon"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 220,
                  damping: 12,
                  delay: 0.2,
                }}
              >
                <CheckCircle2 size={42} strokeWidth={1.8} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h2 id="newsletter-success-title">
                  Successfully Subscribed!
                </h2>

                <p>
                  Thank you for joining the SilverHub newsletter.
                </p>
              </motion.div>

              <button
                type="button"
                className="newsletter-done-button"
                onClick={() => setShowPopup(false)}
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}