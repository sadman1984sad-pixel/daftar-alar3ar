package com.sharaf.cinema;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.TextView;
import androidx.annotation.Nullable;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.trackselection.DefaultTrackSelector;
import androidx.media3.ui.PlayerView;
import java.util.ArrayList;
import org.json.JSONArray;
import org.json.JSONObject;

public class SharafCinemaPlayerActivity extends Activity {
    private ExoPlayer player;
    private DefaultTrackSelector trackSelector;
    private PlayerView playerView;
    private final ArrayList<JSONObject> variants = new ArrayList<>();
    private int selectedVariant = 0;
    private String title = "سينما شرف";
    private long resumePosition = 0L;
    private TextView status;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().requestFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);

        title = getIntent().getStringExtra("title");
        if (title == null || title.isEmpty()) title = "سينما شرف";
        resumePosition = getIntent().getLongExtra("startPosition", 0L);
        readVariants(getIntent().getStringExtra("variants"));

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        playerView = new PlayerView(this);
        playerView.setUseController(true);
        playerView.setShowBuffering(PlayerView.SHOW_BUFFERING_ALWAYS);
        root.addView(playerView, new FrameLayout.LayoutParams(-1, -1));

        TextView heading = new TextView(this);
        heading.setText(title);
        heading.setTextColor(Color.WHITE);
        heading.setTextSize(15);
        heading.setMaxLines(1);
        heading.setBackgroundColor(0x99000000);
        heading.setPadding(18, 12, 18, 12);
        FrameLayout.LayoutParams headingParams = new FrameLayout.LayoutParams(-1, -2, Gravity.TOP);
        root.addView(heading, headingParams);

        Button quality = new Button(this);
        quality.setText("الجودة");
        quality.setTextColor(Color.WHITE);
        quality.setBackgroundColor(0xCC222222);
        FrameLayout.LayoutParams qualityParams = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.END);
        qualityParams.setMargins(0, 62, 12, 0);
        root.addView(quality, qualityParams);
        quality.setOnClickListener(v -> showQualityPicker());

        status = new TextView(this);
        status.setTextColor(Color.WHITE);
        status.setTextSize(13);
        status.setBackgroundColor(0x99000000);
        status.setPadding(12, 8, 12, 8);
        FrameLayout.LayoutParams statusParams = new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM);
        root.addView(status, statusParams);
        setContentView(root);

        initializePlayer();
    }

    private void readVariants(String raw) {
        try {
            JSONArray array = new JSONArray(raw == null ? "[]" : raw);
            for (int i = 0; i < array.length(); i++) {
                JSONObject item = array.optJSONObject(i);
                if (item != null && item.optString("url").startsWith("https://")) variants.add(item);
            }
        } catch (Exception ignored) { }
    }

    private void initializePlayer() {
        trackSelector = new DefaultTrackSelector(this);
        player = new ExoPlayer.Builder(this).setTrackSelector(trackSelector).build();
        playerView.setPlayer(player);
        player.addListener(new Player.Listener() {
            @Override public void onPlayerError(PlaybackException error) {
                status.setText("تعذر تشغيل المصدر: " + error.getErrorCodeName() + " — تحقق من الرابط أو الترخيص.");
            }
            @Override public void onPlaybackStateChanged(int state) {
                if (state == Player.STATE_BUFFERING) status.setText("جارٍ تحميل الفيلم…");
                else if (state == Player.STATE_READY) status.setText("سينما شرف");
                else if (state == Player.STATE_ENDED) status.setText("انتهى الفيلم");
            }
        });
        String url = getIntent().getStringExtra("url");
        if (url == null || url.isEmpty()) { finish(); return; }
        playSource(url, getIntent().getStringExtra("subtitles"), resumePosition);
    }

    private MediaItem buildMediaItem(String url, String subtitleJson) {
        MediaItem.Builder builder = new MediaItem.Builder().setUri(Uri.parse(url)).setMediaId(url);
        try {
            JSONArray subtitles = new JSONArray(subtitleJson == null ? "[]" : subtitleJson);
            ArrayList<MediaItem.SubtitleConfiguration> configs = new ArrayList<>();
            for (int i = 0; i < subtitles.length(); i++) {
                JSONObject item = subtitles.optJSONObject(i);
                if (item == null) continue;
                String subtitleUrl = item.optString("url");
                if (!subtitleUrl.startsWith("https://")) continue;
                String mime = item.optString("mimeType");
                if (mime.isEmpty()) mime = subtitleUrl.toLowerCase().contains(".srt") ? "application/x-subrip" : "text/vtt";
                configs.add(new MediaItem.SubtitleConfiguration.Builder(Uri.parse(subtitleUrl))
                    .setMimeType(mime)
                    .setLanguage(item.optString("language", "ar"))
                    .setLabel(item.optString("label", "ترجمة"))
                    .setSelectionFlags(C.SELECTION_FLAG_DEFAULT)
                    .build());
            }
            if (!configs.isEmpty()) builder.setSubtitleConfigurations(configs);
        } catch (Exception ignored) { }
        return builder.build();
    }

    private void playSource(String url, String subtitles, long position) {
        player.setMediaItem(buildMediaItem(url, subtitles));
        player.prepare();
        if (position > 0) player.seekTo(position);
        player.play();
    }

    private void showQualityPicker() {
        if (variants.isEmpty()) {
            new AlertDialog.Builder(this).setMessage("لا توجد نسخ جودة بديلة لهذا الفيلم. إذا كان المصدر HLS متكيفاً فسيختار المشغّل الجودة تلقائياً.")
                .setPositiveButton("حسناً", null).show();
            return;
        }
        String[] labels = new String[variants.size()];
        for (int i = 0; i < variants.size(); i++) {
            JSONObject item = variants.get(i);
            labels[i] = item.optString("label", "نسخة " + (i + 1));
        }
        new AlertDialog.Builder(this).setTitle("اختر جودة العرض").setSingleChoiceItems(labels, selectedVariant, (dialog, which) -> {
            long position = player.getCurrentPosition();
            selectedVariant = which;
            JSONObject item = variants.get(which);
            String url = item.optString("url");
            playSource(url, getIntent().getStringExtra("subtitles"), position);
            dialog.dismiss();
        }).setNegativeButton("إلغاء", null).show();
    }

    @Override protected void onStop() {
        super.onStop();
        if (player != null) {
            resumePosition = player.getCurrentPosition();
            player.pause();
        }
    }

    @Override protected void onDestroy() {
        if (player != null) {
            player.release();
            player = null;
        }
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        super.onDestroy();
    }
}
