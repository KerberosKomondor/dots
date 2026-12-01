// Kill new-tab ads (re-asserted every startup; Firefox updates keep flipping defaults)
user_pref("browser.newtabpage.activity-stream.showSponsored", false);            // sponsored stories
user_pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);    // sponsored shortcuts
user_pref("browser.newtabpage.activity-stream.system.showSponsored", false);
user_pref("browser.newtabpage.activity-stream.system.showSponsoredTopSites", false);
user_pref("browser.newtabpage.activity-stream.unifiedAds.tiles.enabled", false);
user_pref("browser.newtabpage.activity-stream.unifiedAds.spocs.enabled", false);
user_pref("browser.newtabpage.activity-stream.unifiedAds.adsFeed.enabled", false);
user_pref("browser.newtabpage.activity-stream.showSponsoredCheckboxes", false);
user_pref("browser.newtabpage.activity-stream.feeds.topsites.contile", false);
user_pref("browser.topsites.contile.enabled", false);
user_pref("browser.newtabpage.activity-stream.feeds.section.topstories", false);   // "Popular Today" / stories section
user_pref("browser.newtabpage.activity-stream.discoverystream.sections.enabled", false);
