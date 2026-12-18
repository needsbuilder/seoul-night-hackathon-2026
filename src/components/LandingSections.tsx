"use client";

import NavigationAndHero from "@/sections/navigation-and-hero/App.jsx";
import "@/sections/navigation-and-hero/style.css";
import ComponentVariantsAnd from "@/sections/component-variants-and/App.jsx";
import "@/sections/component-variants-and/style.css";
import DesignWithoutDistractions from "@/sections/design-without-distractions/App.jsx";
import "@/sections/design-without-distractions/style.css";
import AboutTheCompany from "@/sections/about-the-company/App.jsx";
import "@/sections/about-the-company/style.css";
import DownloadSketch from "@/sections/download-sketch/App.jsx";
import "@/sections/download-sketch/style.css";
import FooterNavigation from "@/sections/footer-navigation/App.jsx";
import "@/sections/footer-navigation/style.css";

export function LandingSections() {
  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#212123]">
      <div className="navigation-and-hero-root">
        <NavigationAndHero />
      </div>
      <main>
        <div className="component-variants-and-root">
          <ComponentVariantsAnd />
        </div>
        <div className="design-without-distractions-root">
          <DesignWithoutDistractions />
        </div>
        <div className="about-the-company-root">
          <AboutTheCompany />
        </div>
        <div className="download-sketch-root">
          <DownloadSketch />
        </div>
      </main>
      <div className="footer-navigation-root">
        <FooterNavigation />
      </div>
    </div>
  );
}
