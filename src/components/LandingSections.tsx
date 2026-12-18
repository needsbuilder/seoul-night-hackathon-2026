"use client";

import dynamic from "next/dynamic";

import Navigation from "@/sections/navigation/App.jsx";
import "@/sections/navigation/style.css";
import AiWorkspaceHero from "@/sections/ai-workspace-hero/App.jsx";
import "@/sections/ai-workspace-hero/style.css";
import "@/sections/customer-logos/style.css";
import GetMoreDoneWithAgents from "@/sections/get-more-done-with-agents/App.jsx";
import "@/sections/get-more-done-with-agents/style.css";
import "@/sections/an-agent-for-every-use-case/style.css";
import "@/sections/work-in-context/style.css";
import "@/sections/full-control/style.css";
import ConsiderYourselfLimitless from "@/sections/consider-yourself-limitless/App.jsx";
import "@/sections/consider-yourself-limitless/style.css";
import "@/sections/let-work-flow/style.css";
import "@/sections/customer-outcomes/style.css";
import EnterpriseTrustAnd from "@/sections/enterprise-trust-and/App.jsx";
import "@/sections/enterprise-trust-and/style.css";
import ClosingCallToAction from "@/sections/closing-call-to-action/App.jsx";
import "@/sections/closing-call-to-action/style.css";
import Footer from "@/sections/footer/App.jsx";
import "@/sections/footer/style.css";

const CustomerLogos = dynamic(() => import("@/sections/customer-logos/App.jsx"), { ssr: false });
const AnAgentForEveryUseCase = dynamic(() => import("@/sections/an-agent-for-every-use-case/App.jsx"), {
  ssr: false,
});
const WorkInContext = dynamic(() => import("@/sections/work-in-context/App.jsx"), { ssr: false });
const FullControl = dynamic(() => import("@/sections/full-control/App.jsx"), { ssr: false });
const LetWorkFlow = dynamic(() => import("@/sections/let-work-flow/App.jsx"), { ssr: false });
const CustomerOutcomes = dynamic(() => import("@/sections/customer-outcomes/App.jsx"), { ssr: false });

export function LandingSections() {
  return (
    <div className="min-h-screen bg-white text-black">
      <div className="navigation-root">
        <Navigation />
      </div>
      <main>
        <div className="ai-workspace-hero-root">
          <AiWorkspaceHero />
        </div>
        <div className="customer-logos-root">
          <CustomerLogos />
        </div>
        <div className="get-more-done-with-agents-root">
          <GetMoreDoneWithAgents />
        </div>
        <div className="an-agent-for-every-use-case-root">
          <AnAgentForEveryUseCase />
        </div>
        <div className="work-in-context-root">
          <WorkInContext />
        </div>
        <div className="full-control-root">
          <FullControl />
        </div>
        <div className="consider-yourself-limitless-root">
          <ConsiderYourselfLimitless />
        </div>
        <div className="let-work-flow-root">
          <LetWorkFlow />
        </div>
        <div className="customer-outcomes-root">
          <CustomerOutcomes />
        </div>
        <div className="enterprise-trust-and-root">
          <EnterpriseTrustAnd />
        </div>
        <div className="closing-call-to-action-root">
          <ClosingCallToAction />
        </div>
      </main>
      <div className="footer-root">
        <Footer />
      </div>
    </div>
  );
}
