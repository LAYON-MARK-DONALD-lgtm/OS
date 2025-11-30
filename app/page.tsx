"use client";
import React from 'react';

// Define the interface for a single project item
interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  link: string;
  image: string;
  openInNewTab: boolean;
}

// --- Style Constants (Updated for Neon Purple Theme) ---
const PRIMARY_BG = "bg-[#0A0A0A]"; 
const CARD_BG = "bg-[#161616]"; 
const TEXT_PRIMARY_COLOR = "text-white";
const TEXT_SECONDARY_COLOR = "text-gray-400";
const ACCENT_PURPLE = "text-[#9732FF]"; 
const PRIMARY_BUTTON_BG = "bg-[#9732FF]"; 
const PRIMARY_BUTTON_HOVER = "hover:bg-[#7a26cc]"; 
const BUTTON_SECONDARY_HOVER_TEXT = "hover:text-[#9732FF]";

const NAME = "MARK DONALD LAYON"; 

const portfolioItems: PortfolioItem[] = [
  {
    id: 2,
    title: "FCFS Scheduler Simulator",
    description:
      "A simulator for the First-Come, First-Served (FCFS) CPU scheduling algorithm, visualizing process execution.",
    link: "/projects/fcfs", 
    image: "https://placehold.co/600x400/161616/FFFFFF?text=Simulator+Project", 
    openInNewTab: true,
  },
  {
    id: 3,
    title: "Botchokoy E-Commerce Shop",
    description:
      "A simple e-commerce site mock-up featuring product browsing, search, cart, and secure checkout process.",
    link: "https://botchokoy.vercel.app/", 
    image: "https://placehold.co/600x400/161616/FFFFFF?text=E-Commerce+Mockup", 
    openInNewTab: true,
  },
];

// Placeholder for the image. Use a standard <img> tag with a direct URL.
const heroImage = "/donald.jpg"; 

// Keyframes for the abstract shape animation (must be in a <style> block for React single file)
const globalStyles = `
  /* Custom class for the rotated square/rhombus cutout with glow */
  .rhombus-cutout {
    clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
    box-shadow: 0 0 40px rgba(151, 50, 255, 0.6); /* Neon purple glow */
    border: 3px solid rgba(151, 50, 255, 0.4); /* Subtle border effect */
  }

  /* Custom class for the neon dots background */
  .neon-dots-bg {
    background-image: radial-gradient(circle, #9732FF 1px, transparent 1px);
    background-size: 20px 20px;
    opacity: 0.15;
  }
`;

// Helper function to render a standard <a> tag
const StandardLink = ({ href, className, children, target = "_self" }: any) => (
  <a href={href} className={className} target={target} rel={target === "_blank" ? "noopener noreferrer" : undefined}>
    {children}
  </a>
);

export default function App(): React.JSX.Element {

  const navLinks = [
    { name: 'Home', href: "#" },
    { name: 'About', href: "#about" },
    { name: 'Portfolio', href: "#portfolio" },
  ];

  return (
    <div className={`min-h-screen ${TEXT_PRIMARY_COLOR} font-sans ${PRIMARY_BG}`}>
      {/* Inject global styles */}
      <style>{globalStyles}</style>
      
      {/* Top Bar / Navigation */}
      <nav className="flex items-center justify-between py-6 px-4 md:px-16 max-w-7xl mx-auto relative z-20">
        <div className="flex items-center">
          <span className="font-extrabold text-2xl tracking-wider">
            <span className={`${ACCENT_PURPLE}`}>{'{'}</span>MARK DONALD<span className={`${ACCENT_PURPLE}`}>{'}'}</span>
          </span>
        </div>
        <div className="flex space-x-8 items-center">
          {navLinks.map((item) => (
            <StandardLink 
              key={item.name}
              href={item.href}
              className={`text-sm font-medium ${TEXT_SECONDARY_COLOR} hover:${ACCENT_PURPLE.replace('text-', '')} transition-colors hidden md:block`}
            >
              {item.name}
            </StandardLink>
          ))}
          <StandardLink href="#contact"
            className={`px-6 py-2 text-sm font-semibold rounded-md ${PRIMARY_BUTTON_BG} ${TEXT_PRIMARY_COLOR} ${PRIMARY_BUTTON_HOVER} transition-colors shadow-lg`}
          >
            Contact Me
          </StandardLink>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 md:p-16 relative">
        
        {/* Social Sidebar */}
        <div className="hidden lg:flex fixed right-0 top-1/2 transform -translate-y-1/2 w-12 flex-col items-center space-y-4 text-white/70 z-20"> 
            <a href="https://facebook.com" target="_blank" className={`text-xl opacity-80 hover:opacity-100 ${ACCENT_PURPLE} transition-opacity`}>&#xf09a;</a>
            <a href="https://github.com/joelsardan" target="_blank" className={`text-xl opacity-80 hover:opacity-100 ${ACCENT_PURPLE} transition-opacity`}>&#xf09b;</a>
            <a href="https://linkedin.com" target="_blank" className={`text-xl opacity-80 hover:opacity-100 ${ACCENT_PURPLE} transition-opacity`}>&#xf0e1;</a>
            <a href="https://twitter.com" target="_blank" className={`text-xl opacity-80 hover:opacity-100 ${ACCENT_PURPLE} transition-opacity`}>&#xf099;</a>
            <a href="https://instagram.com" target="_blank" className={`text-xl opacity-80 hover:opacity-100 ${ACCENT_PURPLE} transition-opacity`}>&#xf16d;</a>
            <div className={`h-20 w-0.5 ${ACCENT_PURPLE.replace('text-', 'bg-')}/50`} /> 
        </div>

        {/* Hero Section */}
        <section className="py-20 flex flex-col lg:flex-row items-center justify-between relative z-10">
          
          {/* Text Content */}
          <div className="lg:w-1/2 text-center lg:text-left mb-12 lg:mb-0 pr-0 lg:pr-10">
            <p className={`text-md md:text-xl font-light ${ACCENT_PURPLE} mb-4 tracking-widest uppercase`}>I'm a Web Developer</p>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
              I am <span className={`${ACCENT_PURPLE}`}>Mark Donald</span> <br />UI/UX Designer
            </h1>
            <p className={`${TEXT_SECONDARY_COLOR} text-lg mb-8 max-w-xl lg:max-w-none mx-auto lg:mx-0`}>
              Hello, my name is Mark Donald Layon. If you are looking for a UI/UX designer and web developer, then you are coming to the right place.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 justify-center lg:justify-start">
              <StandardLink href="#contact" 
                className={`flex items-center justify-center ${PRIMARY_BUTTON_BG} ${TEXT_PRIMARY_COLOR} font-medium px-8 py-3 rounded-lg ${PRIMARY_BUTTON_HOVER} transition-all shadow-lg text-lg`}>
                Contact With Me
              </StandardLink>
            </div>
          </div>

          {/* IMAGE — NOW CIRCULAR */}
          <div className="lg:w-1/2 flex justify-center lg:justify-end relative h-[450px] w-full mt-10 lg:mt-0">
            <div className="relative w-[300px] h-[300px] overflow-hidden z-10 rounded-full border-4 border-[#9732FF] shadow-xl">
              <img
                src={heroImage}
                alt="Mark Donald Layon Portrait"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

        </section>

        {/* ABOUT ME */}
        <section id="about" className="my-20 pt-16 border-t border-gray-800/50"> 
            <div className="w-full text-center lg:text-left">
                <p className={`text-sm tracking-widest ${ACCENT_PURPLE} mb-2 font-medium uppercase`}>
                    About Me
                </p>
                <h3 className="text-4xl md:text-5xl font-extrabold mb-8 leading-tight">
                    I am <span className={`${ACCENT_PURPLE}`}>available</span> for projects
                </h3>
                <p className={`${TEXT_SECONDARY_COLOR} text-lg leading-relaxed mb-6 max-w-4xl mx-auto lg:mx-0`}>
                    I'm Mark Donald Layon, a dedicated Web Developer specializing in creating immersive and highly functional digital experiences...
                </p>
            </div>
        </section>

        {/* PORTFOLIO */}
        <section id="portfolio" className="my-20 pt-16 border-t border-gray-800/50">
          <div className="mb-12 text-center lg:text-left">
            <p className={`text-sm tracking-widest ${ACCENT_PURPLE} mb-2 font-medium uppercase`}>My Work</p>
            <h3 className="text-4xl md:text-5xl font-extrabold">Recent Projects</h3>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
            {portfolioItems.map((project) => (
              <div
                key={project.id}
                className={`${CARD_BG} rounded-lg shadow-xl border border-[#333] hover:border-[#9732FF] transition-all duration-300 p-6`}
              >
                <span className={`text-xs tracking-widest ${ACCENT_PURPLE} mb-1 block uppercase font-semibold`}>
                  Website Development
                </span>
                <h4 className={`text-2xl font-bold mb-3 ${TEXT_PRIMARY_COLOR}`}>{project.title}</h4>
                <p className={`text-sm ${TEXT_SECONDARY_COLOR} mb-6`}>
                  {project.description}
                </p>
                <a
                  href={project.link}
                  className={`text-md font-semibold ${ACCENT_PURPLE} ${BUTTON_SECONDARY_HOVER_TEXT} transition-colors flex items-center`}
                  target={project.openInNewTab ? "_blank" : "_self"}
                >
                  View Project <span className="ml-2 text-lg leading-none">&rarr;</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className={`my-20 pt-16 p-8 md:p-12 ${CARD_BG} rounded-lg border border-[#333] text-center`}
        >
            <h3 className="text-4xl md:text-5xl font-extrabold mb-4">
                Let's get in touch.
            </h3>
            <p className={`${TEXT_SECONDARY_COLOR} text-lg mb-8 max-w-2xl mx-auto`}>
                I'm currently open for new opportunities and collaborations...
            </p>
            
            <form className="max-w-2xl mx-auto space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input type="text" placeholder="Your Name"
                        className={`w-full p-4 ${PRIMARY_BG} border border-gray-700 rounded-md`} />
                    <input type="email" placeholder="Your Email"
                        className={`w-full p-4 ${PRIMARY_BG} border border-gray-700 rounded-md`} />
                </div>
                <input type="text" placeholder="Subject"
                    className={`w-full p-4 ${PRIMARY_BG} border border-gray-700 rounded-md`} />
                <textarea placeholder="Your Message" rows={6}
                    className={`w-full p-4 ${PRIMARY_BG} border border-gray-700 rounded-md`} />
                <button
                    type="submit"
                    className={`w-full ${PRIMARY_BUTTON_BG} ${TEXT_PRIMARY_COLOR} font-semibold px-8 py-4 rounded-md`}
                >
                    Send Message
                </button>
            </form>
        </section>  
      </div>

      {/* FOOTER */}
      <footer className={`border-t border-gray-800 py-6 text-center text-sm ${TEXT_SECONDARY_COLOR}`}>
        <p>
          &copy; {new Date().getFullYear()} **{NAME}**. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
