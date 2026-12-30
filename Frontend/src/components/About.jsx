import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="w-full">
      <div className="px-5 pt-16 pb-12 text-center md:px-14">
        <p className="eyebrow mb-3 text-neutral-400">Our story</p>
        <h1 className="font-serif text-4xl font-semibold md:text-5xl">About us</h1>
      </div>

      <section className="grid min-h-[560px] md:grid-cols-2">
        <div className="h-[380px] md:h-auto">
          <img
            src="/images/hero.jpg"
            alt="store"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center bg-sand px-6 py-16 md:p-20">
          <p className="eyebrow mb-[18px] text-neutral-500">LiFlow Store</p>
          <h2 className="font-serif text-4xl font-semibold">Ultimate choice for shopping</h2>
          <p className="mt-[18px] mb-[30px] max-w-[440px] text-lg leading-[1.7] text-neutral-600">
            Ultimate choice for shopping as we have affordable prices, best quality products and much more.
            We only have one branch that is located in New York.
          </p>
          <Link to="/products" className="btn-dark self-start">Shop now</Link>
        </div>
      </section>
    </div>
  );
};

export default About;
