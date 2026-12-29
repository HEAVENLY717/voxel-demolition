(function () {
  "use strict";

  var canvas = document.getElementById("unity-canvas");
  var stage = document.getElementById("stage");
  var stageWrap = document.querySelector(".stage-wrap");
  var loading = document.getElementById("unity-loading");
  var loaderFill = document.getElementById("loader-fill");
  var loaderPct = document.getElementById("loader-pct");
  var warningBox = document.getElementById("unity-warning");
  var errorPanel = document.getElementById("error-panel");
  var errorMessage = document.getElementById("error-message");
  var errorRetry = document.getElementById("error-retry");
  var mobileGate = document.getElementById("mobile-gate");
  var mobileContinue = document.getElementById("mobile-continue");
  var fullscreenBtn = document.getElementById("fullscreen-btn");

  var booted = false;
  var unityInstance = null;
  // Heavy Unity assets are served by jsDelivr when reachable (much faster from
  // mainland China than github.io). The tag is immutable; bump it + app.js when
  // Build/* changes. A tiny HEAD probe falls back to same-origin files if the
  // CDN is unavailable. Add ?cdn=0 to force the fallback.
  var ASSET_TAG = "site-20261229a";
  var MIRROR_BUILD = "https://cdn.jsdelivr.net/gh/HEAVENLY717/voxel-demolition@" + ASSET_TAG + "/Build";
  var LOCAL_BUILD = "Build";

  function fitStage() {
    if (!stageWrap) return;
    var availW = Math.max(280, stageWrap.clientWidth);
    var availH = Math.max(160, stageWrap.clientHeight);
    var scale = Math.min(availW / 16, availH / 9);
    var w = Math.max(280, Math.floor(scale * 16));
    var h = Math.floor(w * 9 / 16);
    stage.style.width = w + "px";
    stage.style.height = h + "px";
  }

  fitStage();
  window.addEventListener("resize", fitStage);
  window.addEventListener("orientationchange", function () { setTimeout(fitStage, 120); });

  function setProgress(p) {
    var percent = Math.max(0, Math.min(100, Math.round(p * 100)));
    if (loaderFill) loaderFill.style.width = percent + "%";
    if (loaderPct) loaderPct.textContent = percent + "%";
  }

  function showBanner(msg, type) {
    if (!warningBox) return;
    var row = document.createElement("div");
    row.textContent = msg;
    warningBox.appendChild(row);
    warningBox.style.display = "block";
    warningBox.classList.toggle("is-error", type === "error");
    if (type !== "error") {
      setTimeout(function () {
        if (row.parentNode === warningBox) warningBox.removeChild(row);
        if (!warningBox.children.length) warningBox.style.display = "none";
      }, 5200);
    }
  }

  function fail(message) {
    if (loading) loading.classList.add("is-hidden");
    if (errorMessage) errorMessage.textContent = message || "WebGL 资源没有成功加载。";
    if (errorPanel) errorPanel.hidden = false;
  }

  function chooseAssetBase(done) {
    var params = new URLSearchParams(window.location.search || "");
    if (params.get("cdn") === "0" || !MIRROR_BUILD) { done(LOCAL_BUILD); return; }
    if (params.get("cdn") === "1") { done(MIRROR_BUILD); return; }
    var finished = false;
    var timer = setTimeout(function () {
      if (finished) return;
      finished = true;
      done(LOCAL_BUILD);
    }, 3500);
    function finish(base) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      done(base);
    }
    fetch(MIRROR_BUILD + "/WebGL.loader.js", { method: "HEAD", mode: "cors", cache: "no-store" })
      .then(function (res) { finish(res && res.ok ? MIRROR_BUILD : LOCAL_BUILD); })
      .catch(function () { finish(LOCAL_BUILD); });
  }

  function boot() {
    if (booted) return;
    booted = true;
    if (mobileGate) mobileGate.hidden = true;

    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("mousedown", function () { try { canvas.focus(); } catch (e) {} });

    setProgress(0);
    loading.style.display = "flex";
    loading.classList.remove("is-hidden");
    chooseAssetBase(function (base) { startUnity(base); });
  }

  function startUnity(buildUrl) {
    var config = {
      dataUrl: buildUrl + "/WebGL.data",
      frameworkUrl: buildUrl + "/WebGL.framework.js",
      codeUrl: buildUrl + "/WebGL.wasm",
      streamingAssetsUrl: "StreamingAssets",
      companyName: "SunnyCoastDemolition",
      productName: "拆迁",
      productVersion: "0.1",
      showBanner: showBanner
    };

    var script = document.createElement("script");
    script.src = buildUrl + "/WebGL.loader.js";
    script.onload = function () {
      createUnityInstance(canvas, config, function (progress) {
        setProgress(progress);
      }).then(function (instance) {
        unityInstance = instance;
        setProgress(1);
        loading.classList.add("is-hidden");
        setTimeout(function () {
          if (loading) loading.style.display = "none";
        }, 420);
        window.addEventListener("beforeunload", function () {
          try { if (unityInstance && unityInstance.Quit) unityInstance.Quit(); } catch (e) {}
        });
      }).catch(function (message) {
        if (buildUrl !== LOCAL_BUILD) {
          // Mirror loaded the loader but Unity assets failed: retry same-origin.
          var localUrl = new URL(window.location.href);
          localUrl.searchParams.set("cdn", "0");
          window.location.replace(localUrl.toString());
        } else {
          fail(String(message || "WebGL 初始化失败"));
        }
      });
    };
    script.onerror = function () {
      if (buildUrl !== LOCAL_BUILD) {
        // CDN unavailable despite probe: fall back to the same-origin loader.
        startUnity(LOCAL_BUILD);
      } else {
        fail("找不到 WebGL.loader.js，请检查站点文件是否上传完整。");
      }
    };
    document.body.appendChild(script);
  }

  function isTouchOnlyPhone() {
    var ua = navigator.userAgent || "";
    var mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var small = Math.min(window.screen.width || 999, window.screen.height || 999) < 820;
    return mobileUA || (coarse && small);
  }

  if (isTouchOnlyPhone()) {
    if (mobileGate) mobileGate.hidden = false;
  } else {
    boot();
  }

  if (mobileContinue) {
    mobileContinue.addEventListener("click", function () { boot(); });
  }

  if (errorRetry) {
    errorRetry.addEventListener("click", function () { window.location.reload(); });
  }

  if (document.documentElement.requestFullscreen) {
    fullscreenBtn.hidden = false;
    fullscreenBtn.addEventListener("click", function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen().catch(function () {});
      }
    });
    document.addEventListener("fullscreenchange", function () {
      fullscreenBtn.textContent = document.fullscreenElement ? "退出全屏" : "全屏";
      setTimeout(fitStage, 80);
    });
  }
})();
