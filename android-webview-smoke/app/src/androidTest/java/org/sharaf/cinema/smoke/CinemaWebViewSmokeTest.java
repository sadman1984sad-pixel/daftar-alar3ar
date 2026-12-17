package org.sharaf.cinema.smoke;

import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.webkit.WebView;
import android.content.pm.PackageInfo;

import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

@RunWith(AndroidJUnit4.class)
public final class CinemaWebViewSmokeTest {
    private static final long PAGE_TIMEOUT_MS = 150_000L;
    private static final long PER_FILM_TIMEOUT_MS = 18_000L;

    @Test
    public void cinemaMustRenderWithoutOverlapsAndPlayInsideAndroidWebView() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            AtomicReference<WebView> webViewRef = new AtomicReference<>();
            scenario.onActivity(activity -> webViewRef.set(activity.getWebViewForTest()));
            WebView webView = webViewRef.get();
            assertNotNull("Android System WebView was not created", webView);
            PackageInfo provider = WebView.getCurrentWebViewPackage();
            assertNotNull("Android System WebView provider is not installed", provider);
            assertTrue("Playback test must run in Android System WebView, not the Chrome browser: " + provider.packageName,
                    !provider.packageName.toLowerCase().contains("chrome"));

            JSONObject page = waitForCatalog(webView);
            assertTrue("Cinema section did not finish loading its M3U catalogue: " + page,
                    page.optBoolean("loaded") && page.optInt("movieButtons") > 0);

            String tabClick = "(()=>{const b=document.querySelector('#cinema .shc-tabs [data-tab=\\\"movies\\\"]');if(!b)return false;b.click();return true})()";
            assertTrue("Could not open the M3U movies tab", Boolean.parseBoolean(evaluate(webView, tabClick)));

            JSONObject layout = evaluateObject(webView,
                    "JSON.stringify((()=>{"
                    + "const root=document.querySelector('#cinema .shc-app');"
                    + "const filters=[...document.querySelectorAll('#cinema .shc-library-filters select')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}});"
                    + "const overlap=filters.some((a,i)=>filters.slice(i+1).some(b=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1));"
                    + "const buttons=[...document.querySelectorAll('#cinema .shc-card-play-overlay')];"
                    + "const overlaysInside=buttons.every(b=>{const r=b.getBoundingClientRect(),p=b.closest('.shc-poster-frame')?.getBoundingClientRect();return !!p&&r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top-1&&r.bottom<=p.bottom+1});"
                    + "return {viewport:innerWidth,rootWidth:root?.clientWidth||0,rootScroll:root?.scrollWidth||0,documentWidth:document.documentElement.scrollWidth,filters,overlap,overlaysInside,buttons:buttons.length};"
                    + "})())");
            assertTrue("Cinema content overflows the Android phone width: " + layout,
                    layout.optInt("rootScroll") <= layout.optInt("rootWidth") + 1);
            assertTrue("Cinema filter controls overlap on Android: " + layout, !layout.optBoolean("overlap"));
            assertTrue("A play overlay is detached from its poster card: " + layout,
                    layout.optBoolean("overlaysInside"));
            assertTrue("No in-card play buttons are available in the Android UI: " + layout,
                    layout.optInt("buttons") > 0);

            StringBuilder attempts = new StringBuilder();
            int playedFilms = 0;
            int sampleCount = Math.min(8, layout.optInt("buttons"));
            for (int i = 0; i < sampleCount; i++) {
                String click = "(()=>{const b=document.querySelectorAll('#cinema .shc-card-play-overlay')[" + i + "];"
                        + "if(!b)return false;b.scrollIntoView({block:'center'});b.click();return true})()";
                if (!Boolean.parseBoolean(evaluate(webView, click))) {
                    attempts.append("item ").append(i).append(": no play button; ");
                    continue;
                }

                long deadline = System.currentTimeMillis() + PER_FILM_TIMEOUT_MS;
                JSONObject media = null;
                boolean thisFilmPlayed = false;
                while (System.currentTimeMillis() < deadline) {
                    media = evaluateObject(webView,
                            "JSON.stringify((()=>{const v=document.querySelector('#shcPlayer video');"
                            + "return {time:v?.currentTime||0,paused:v?.paused??true,readyState:v?.readyState||0,"
                            + "networkState:v?.networkState||0,errorCode:v?.error?.code||0,"
                            + "videoWidth:v?.videoWidth||0,videoHeight:v?.videoHeight||0,"
                            + "status:document.querySelector('#shcPlayerStatus')?.textContent||'',"
                            + "visible:!!v&&!document.querySelector('#shcPlayer')?.classList.contains('shc-hidden')};})())");
                    if (media.optDouble("time") >= 0.5
                            && media.optInt("videoWidth") > 0
                            && media.optInt("videoHeight") > 0
                            && !media.optBoolean("paused")) {
                        thisFilmPlayed = true;
                        playedFilms++;
                        break;
                    }
                    Thread.sleep(500L);
                }
                String title = evaluate(webView,
                        "(()=>{const b=document.querySelectorAll('#cinema .shc-card-play-overlay')[" + i + "];"
                        + "return b?.closest('.shc-card')?.querySelector('.shc-card-title')?.textContent||'عنوان غير معروف'})()");
                attempts.append(title).append(": ")
                        .append(thisFilmPlayed ? "VIDEO_ADVANCED_AND_FRAME_DECODED" : "NO_PLAYBACK")
                        .append(" ").append(media).append("; ");
                if (thisFilmPlayed) {
                    evaluate(webView, "(()=>{const v=document.querySelector('#shcPlayer video');if(v)v.pause();return true})()");
                }
            }

            int requiredPlayableFilms = Math.min(3, sampleCount);
            assertTrue("Only " + playedFilms + " of " + sampleCount
                    + " sampled films played in Android System WebView; at least "
                    + requiredPlayableFilms + " must advance and decode video frames. "
                    + "Play icons alone are not counted as playback. Attempts: " + attempts,
                    playedFilms >= requiredPlayableFilms);

            JSONObject playerLayout = evaluateObject(webView,
                    "JSON.stringify((()=>{const nodes=[...document.querySelectorAll('#shcPlayer .shc-actions>*')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}});"
                    + "const overlap=nodes.some((a,i)=>nodes.slice(i+1).some(b=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1));"
                    + "return {nodes,overlap};})())");
            assertTrue("Android player quality/subtitle controls overlap: " + playerLayout,
                    !playerLayout.optBoolean("overlap"));
        }
    }

    private static JSONObject waitForCatalog(WebView webView) throws Exception {
        long deadline = System.currentTimeMillis() + PAGE_TIMEOUT_MS;
        JSONObject state = new JSONObject();
        while (System.currentTimeMillis() < deadline) {
            state = evaluateObject(webView,
                    "JSON.stringify((()=>{const s=document.querySelector('#shcStatus');"
                    + "return {complete:document.readyState==='complete',cinema:!!document.querySelector('#cinema .shc-app'),"
                    + "loaded:!!s&&s.textContent.includes('تم تحميل مكتبة M3U'),status:s?.textContent||'',"
                    + "movieButtons:document.querySelectorAll('#cinema .shc-card-play-overlay').length};})())");
            if (state.optBoolean("complete") && state.optBoolean("cinema")
                    && state.optBoolean("loaded") && state.optInt("movieButtons") > 0) {
                return state;
            }
            Thread.sleep(500L);
        }
        return state;
    }

    private static String evaluate(WebView webView, String expression) throws Exception {
        CountDownLatch latch = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(
                () -> webView.evaluateJavascript(expression, value -> {
                    result.set(value);
                    latch.countDown();
                }));
        assertTrue("Timed out while reading the Android WebView state",
                latch.await(10, TimeUnit.SECONDS));
        return result.get() == null ? "null" : result.get();
    }

    private static JSONObject evaluateObject(WebView webView, String expression)
            throws Exception, JSONException {
        String raw = evaluate(webView, expression);
        Object parsed = new JSONTokener(raw).nextValue();
        if (parsed instanceof String) {
            parsed = new JSONTokener((String) parsed).nextValue();
        }
        if (!(parsed instanceof JSONObject)) {
            throw new AssertionError("Expected an object from WebView JavaScript, received: " + raw);
        }
        return (JSONObject) parsed;
    }
}
