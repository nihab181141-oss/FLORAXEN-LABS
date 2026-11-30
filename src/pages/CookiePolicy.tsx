import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { motion } from 'motion/react';

export default function CookiePolicy() {
  return (
    <>
      <Seo
        title="Cookie Policy | Floraxen Labs"
        description="Learn how Floraxen Labs uses cookies to improve your browsing experience."
        path="/cookie-policy"
        noindex
      />

      <div className="pt-28 pb-24 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Cookie Policy' }]} className="mb-8" />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-heading mb-4">Cookie Policy</h1>
            <p className="text-body text-lg">Last updated: October 2026</p>
          </motion.div>

          <div className="prose prose-lg prose-headings:text-heading prose-p:text-body prose-li:text-body prose-a:text-primary hover:prose-a:text-primary-hover max-w-none">
            <h2>What Are Cookies</h2>
            <p>As is common practice with almost all professional websites, this site uses cookies, which are tiny files that are downloaded to your computer, to improve your experience. This page describes what information they gather, how we use it, and why we sometimes need to store these cookies.</p>
            
            <h2>How We Use Cookies</h2>
            <p>We use cookies for a variety of reasons detailed below. Unfortunately, in most cases, there are no industry standard options for disabling cookies without completely disabling the functionality and features they add to this site.</p>

            <h2>The Cookies We Set</h2>
            <ul>
              <li><strong>Site preferences cookies:</strong> In order to provide you with a great experience on this site, we provide the functionality to set your preferences for how this site runs when you use it.</li>
              <li><strong>Form related cookies:</strong> When you submit data to through a form such as those found on contact pages, cookies may be set to remember your user details for future correspondence.</li>
            </ul>

            <h2>Third Party Cookies</h2>
            <p>In some special cases, we also use cookies provided by trusted third parties. The following section details which third party cookies you might encounter through this site.</p>
            <ul>
              <li>This site uses Google Analytics which is one of the most widespread and trusted analytics solutions on the web for helping us to understand how you use the site and ways that we can improve your experience.</li>
              <li>We also use social media buttons and/or plugins on this site that allow you to connect with your social network in various ways.</li>
            </ul>

            <h2>Disabling Cookies</h2>
            <p>You can prevent the setting of cookies by adjusting the settings on your browser (see your browser Help for how to do this). Be aware that disabling cookies will affect the functionality of this and many other websites that you visit.</p>

            <h2>More Information</h2>
            <p>If you are looking for more information, you can contact us via email at <a href="mailto:floraxen27@gmail.com">floraxen27@gmail.com</a>.</p>
          </div>
        </div>
      </div>
    </>
  );
}
