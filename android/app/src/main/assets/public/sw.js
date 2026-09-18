/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "02f8b886dd68c9093c0860121da31096"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8741604c1c8e97ff1607782f8c0e4ee2"
  }, {
    "url": "pwa-192x192.png",
    "revision": "13eaa96d0698cc6b06630802bfcf4be1"
  }, {
    "url": "index.html",
    "revision": "b7a3e3801b77b78fef4c636a20530ce4"
  }, {
    "url": "icon.svg",
    "revision": "00e5efc9f8fa96c1e3f69e7041d4af3f"
  }, {
    "url": "icon-maskable.svg",
    "revision": "c53ee1d505333f199fd66a9da2117b9d"
  }, {
    "url": "favicon.png",
    "revision": "b65f5138576d76bc5177d22c8c103eb1"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "2b2c49fcf4f6c8834d1f8f92aa725cfd"
  }, {
    "url": "assets/index-TTb01ELv.css",
    "revision": null
  }, {
    "url": "assets/index-CvHgQtQk.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "2b2c49fcf4f6c8834d1f8f92aa725cfd"
  }, {
    "url": "favicon.png",
    "revision": "b65f5138576d76bc5177d22c8c103eb1"
  }, {
    "url": "icon.svg",
    "revision": "00e5efc9f8fa96c1e3f69e7041d4af3f"
  }, {
    "url": "pwa-192x192.png",
    "revision": "13eaa96d0698cc6b06630802bfcf4be1"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8741604c1c8e97ff1607782f8c0e4ee2"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "02f8b886dd68c9093c0860121da31096"
  }, {
    "url": "manifest.webmanifest",
    "revision": "de1b0d587e3547afca8086dff36df6b3"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));
