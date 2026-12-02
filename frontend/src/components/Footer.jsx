import React from "react";
import {
  GraduationCap,
  Briefcase,
  Users,
  Building2,
  ArrowUpRight,
  Globe,
} from "lucide-react";

import "./Footer.css";

const Footer = () => {
  const platformLinks = [
    { name: "Career Roadmaps", href: "#features" },
    { name: "Career Readiness Analyzer", href: "#features" },
    { name: "AI Mock Interviews", href: "#features" },
    { name: "Skill Development", href: "#features" },
    { name: "Industry Projects", href: "#features" },
    { name: "Internship Opportunities", href: "#features" },
  ];

  // UPDATED QUICK LINKS
  const quickLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "#about" },
    { name: "Features", href: "#features" },
    { name: "How It Works", href: "#how-it-works" },
    { name: "Login", href: "/login" },
  ];

  return (
    <footer className="fyp-footer">

      <div className="footer-top-line"></div>

      <div className="footer-container">

        {/* BRAND COLUMN */}
        <div className="footer-brand">

          <div className="footer-logo">
            <div className="footer-logo-icon">
              <GraduationCap size={32} />
            </div>

            <span>
              FinalYear<span className="logo-highlight">Pro</span>
            </span>
          </div>

          <p className="footer-description">
            Smart Career Roadmap & Industry Liaison System.
            Bridging the gap between students, mentors, and
            industry through smarter career development.
          </p>

          <div className="footer-socials">

            <a href="/login" aria-label="Student Portal">
              <GraduationCap size={19} />
            </a>

            <a href="/login" aria-label="Mentor Portal">
              <Users size={19} />
            </a>

            <a href="/login" aria-label="Industry Portal">
              <Building2 size={19} />
            </a>

            <a href="#features" aria-label="Platform Features">
              <Globe size={19} />
            </a>

          </div>

        </div>

        {/* PLATFORM COLUMN */}
        <div className="footer-column">

          <h3>PLATFORM</h3>

          <ul>
            {platformLinks.map((link, index) => (
              <li key={index}>
                <span className="footer-bullet"></span>
                <a href={link.href}>{link.name}</a>
              </li>
            ))}
          </ul>

        </div>

        {/* QUICK LINKS COLUMN */}
        <div className="footer-column">

          <h3>QUICK LINKS</h3>

          <ul>
            {quickLinks.map((link, index) => (
              <li key={index}>
                <span className="footer-bullet"></span>
                <a href={link.href}>{link.name}</a>
              </li>
            ))}
          </ul>

        </div>

      </div>

      {/* ROLE INFORMATION */}
      <div className="footer-roles">

        <div className="footer-role-item">
          <GraduationCap size={19} />
          <span>Students</span>
        </div>

        <div className="footer-role-item">
          <Users size={19} />
          <span>Mentors</span>
        </div>

        <div className="footer-role-item">
          <Building2 size={19} />
          <span>Industry Partners</span>
        </div>

        <div className="footer-role-item">
          <Briefcase size={19} />
          <span>Career Opportunities</span>
        </div>

      </div>

      {/* COPYRIGHT */}
      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} FinalYearPro.
          All Rights Reserved.
        </p>

        <a href="#top" className="back-to-top">
          Back to Top <ArrowUpRight size={16} />
        </a>

      </div>

    </footer>
  );
};

export default Footer;

