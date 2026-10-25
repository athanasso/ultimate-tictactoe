let mobileAds = null;
let AdsConsent = null;
let BannerAd = null;
let BannerAdSize = null;
let TestIds = null;

try {
  const ads = require('react-native-google-mobile-ads');
  mobileAds = ads.default;
  AdsConsent = ads.AdsConsent;
  BannerAd = ads.BannerAd;
  BannerAdSize = ads.BannerAdSize;
  TestIds = ads.TestIds;
} catch (e) {}

module.exports = {
  default: mobileAds,
  AdsConsent,
  BannerAd,
  BannerAdSize,
  TestIds,
};
