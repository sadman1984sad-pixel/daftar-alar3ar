package com.sharaf.cinema;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SharafCinemaNative")
public class SharafCinemaNativePlugin extends Plugin {
    @PluginMethod
    public void openPlayer(PluginCall call) {
        String url = call.getString("url", "");
        if (url.isEmpty() || !(url.startsWith("https://") || url.startsWith("content://"))) {
            call.reject("رابط الفيديو غير صالح أو غير آمن.");
            return;
        }

        Intent intent = new Intent(getContext(), SharafCinemaPlayerActivity.class);
        intent.putExtra("url", url);
        intent.putExtra("title", call.getString("title", "سينما شرف"));
        intent.putExtra("variants", call.getString("variants", "[]"));
        intent.putExtra("subtitles", call.getString("subtitles", "[]"));
        intent.putExtra("startPosition", call.getLong("startPosition", 0L));
        getActivity().runOnUiThread(() -> {
            try {
                getActivity().startActivity(intent);
                JSObject result = new JSObject();
                result.put("opened", true);
                call.resolve(result);
            } catch (Exception error) {
                call.reject("تعذر فتح مشغّل سينما شرف.", error);
            }
        });
    }
}
