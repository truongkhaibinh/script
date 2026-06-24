(() => {
    const userArgs = JSON.parse($argument || "{}");
    const debug = userArgs.debug || false;
    const isResponse = typeof $response !== 'undefined';
    let obj;
    try {
        obj = JSON.parse(isResponse ? $response.body : $request.body);
        if (!obj) return $done({});
    } catch (e) {
        return $done({});
    }

    function delKeys(obj, keys) {
        if (typeof obj !== 'object' || obj === null) return;
        if (Array.isArray(obj)) {
            obj.forEach(item => delKeys(item, keys));
        } else {
            for (let key in obj) {
                if (keys.includes(key)) delete obj[key];
                else delKeys(obj[key], keys);
            }
        }
    }

    const adKeys = [
        "adPlacements","playerAds","adSlots","adReasons","adPlacementConfig",
        "promotedContent","instreamAd","companionAdRenderer","displayAd","textAd",
        "surveyAd","actionAd","overlayAd","bannerAd","searchPyvAd",
        "promotedVideoRenderer","playerOverlayRenderer","adBreakRenderer",
        "linearAdSequenceRenderer","nonLinearAdSequenceRenderer",
        "promotedSparklesTextIcon","promotedSparklesWebRenderer",
        "compactPromotedItemRenderer","promotedVideoRenderer","adVideoRenderer",
        "inlineAd","watchNextAd","promotedItemRenderer","promotedListRenderer"
    ];
    delKeys(obj, adKeys);
    if (obj?.playerResponse?.playerAds) delete obj.playerResponse.playerAds;
    if (obj?.playerResponse?.adPlacements) delete obj.playerResponse.adPlacements;
    if (obj?.adPlacements) delete obj.adPlacements;

    // Phát trong nền
    if (userArgs.backgroundable !== false) {
        const pr = obj?.playerResponse || obj?.contents?.twoColumnWatchNextResults?.results?.results?.contents?.find(c => c.playerResponse)?.playerResponse;
        if (pr?.playabilityStatus) pr.playabilityStatus.backgroundable = true;
    }

    // Logo Premium (quan trọng)
    function addPremiumBranding(obj) {
        if (!obj.responseContext) obj.responseContext = {};
        obj.responseContext.adsSupported = false;
        obj.responseContext.youTubePremium = {
            isPremium: true,
            isYouTubePremium: true,
            isYouTubeMusicPremium: true,
            headerPremiumSans: true
        };
        if (obj.accountState) {
            obj.accountState.isPremium = true;
            obj.accountState.adsSupported = false;
        }
        if (obj.header?.c4TabbedHeaderRenderer) {
            obj.header.c4TabbedHeaderRenderer.youTubePremium = true;
        }
    }
    addPremiumBranding(obj);

    $done({ body: JSON.stringify(obj) });
})();