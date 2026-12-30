import React from 'react';
import { FaFacebookF, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { FiPhone, FiMail } from 'react-icons/fi';

const socials = [
  { href: 'https://www.facebook.com/Daraz.pk', icon: <FaFacebookF />, label: 'Facebook' },
  { href: 'https://www.instagram.com/daraz.pk/', icon: <FaInstagram />, label: 'Instagram' },
  { href: 'https://wa.me/+923158915792', icon: <FaWhatsapp />, label: 'WhatsApp' },
];

const Contact = () => {
  return (
    <div className="w-full">
      <div className="px-5 pt-16 pb-12 text-center md:px-14">
        <p className="eyebrow mb-3 text-neutral-400">Get in touch</p>
        <h1 className="font-serif text-4xl font-semibold md:text-5xl">Contact</h1>
      </div>

      <section className="grid min-h-[560px] md:grid-cols-2">
        <div className="flex flex-col justify-center bg-ink px-6 py-16 text-white md:p-20">
          <h2 className="font-serif text-4xl font-semibold">Email and contact details</h2>
          <div className="mt-10 space-y-6 text-lg">
            <a href="tel:+923158915792" className="flex items-center gap-4 hover:opacity-70">
              <span className="grid h-12 w-12 place-items-center border border-white/30"><FiPhone /></span>
              +92 315 8915792
            </a>
            <a href="mailto:mubashiraijaz1@gmail.com" className="flex items-center gap-4 hover:opacity-70">
              <span className="grid h-12 w-12 place-items-center border border-white/30"><FiMail /></span>
              mubashiraijaz1@gmail.com
            </a>
          </div>

          <h3 className="eyebrow mt-14 mb-5 text-white/60">Social links</h3>
          <div className="flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="grid h-12 w-12 place-items-center bg-white text-lg text-ink transition hover:bg-neutral-200"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
        <div className="h-[380px] md:h-auto">
          <img
            src="/images/sell.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </section>
    </div>
  );
};

export default Contact;
