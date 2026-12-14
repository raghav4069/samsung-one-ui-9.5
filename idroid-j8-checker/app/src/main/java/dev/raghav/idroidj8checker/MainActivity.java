package dev.raghav.idroidj8checker;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.content.Intent;
import android.net.Uri;
import android.media.AudioManager;
import android.view.Gravity;
import android.view.View;
import android.widget.*;

public class MainActivity extends Activity {
    private final int bg = Color.rgb(10, 15, 29);
    private final int panel = Color.rgb(28, 37, 57);
    private final int blue = Color.rgb(102, 169, 255);
    private LinearLayout root;
    private AudioManager audio;

    int dp(float v) { return (int)(v * getResources().getDisplayMetrics().density + .5f); }

    GradientDrawable shape(int color, int radius) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(dp(radius));
        return d;
    }

    TextView label(String s, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s); t.setTextSize(size); t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return t;
    }

    LinearLayout vertical() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        return l;
    }

    LinearLayout horizontal() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.HORIZONTAL);
        l.setGravity(Gravity.CENTER_VERTICAL);
        return l;
    }

    void addText(LinearLayout p, String s, int size, int color, boolean bold, int top) {
        TextView t = label(s, size, color, bold);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(top); p.addView(t, lp);
    }

    LinearLayout card(LinearLayout p) {
        LinearLayout c = vertical();
        c.setPadding(dp(16), dp(15), dp(16), dp(15));
        c.setBackground(shape(panel, 22));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(12); p.addView(c, lp);
        return c;
    }

    TextView pill(String s, int color) {
        TextView t = label(s, 14, Color.WHITE, true);
        t.setGravity(Gravity.CENTER); t.setPadding(dp(12), dp(12), dp(12), dp(12));
        t.setBackground(shape(color, 16));
        return t;
    }

    void buttonRow(LinearLayout parent, String a, String b, Runnable ra, Runnable rb) {
        LinearLayout row = horizontal();
        TextView x = pill(a, Color.rgb(52, 87, 139));
        TextView y = pill(b, Color.rgb(52, 87, 139));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(62), 1);
        lp.rightMargin = dp(6); row.addView(x, lp);
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(0, dp(62), 1);
        rp.leftMargin = dp(6); row.addView(y, rp);
        x.setOnClickListener(v -> ra.run()); y.setOnClickListener(v -> rb.run());
        LinearLayout.LayoutParams outer = new LinearLayout.LayoutParams(-1, -2);
        outer.topMargin = dp(10); parent.addView(row, outer);
    }

    void launch(String action, Uri uri) {
        try {
            Intent i = new Intent(action);
            if (uri != null) i.setData(uri);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "This app is not available on this phone.", Toast.LENGTH_SHORT).show();
        }
    }

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        audio = (AudioManager)getSystemService(AUDIO_SERVICE);
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        showHome();
    }

    void base(String subtitle) {
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(bg);
        root = vertical();
        root.setPadding(dp(20), dp(24), dp(20), dp(28));
        scroll.addView(root);
        addText(root, "iDroid Lite", 30, Color.WHITE, true, 0);
        addText(root, subtitle, 12, blue, true, 3);
        setContentView(scroll);
    }

    void showHome() {
        base("J8 EDITION  •  LIGHTWEIGHT ANDROID UI");
        LinearLayout hero = card(root);
        addText(hero, "Hello.", 28, Color.WHITE, true, 0);
        addText(hero, "A compact iOS-inspired interface designed to run on your Galaxy J8.", 15, Color.LTGRAY, false, 8);
        addText(hero, "This is a visual Android experience, not Apple's iOS or the original iDroid emulator.", 12, Color.rgb(190,200,218), false, 12);

        LinearLayout apps = card(root);
        addText(apps, "QUICK APPS", 12, blue, true, 0);
        buttonRow(apps, "☎  Phone", "⚙  Settings",
                () -> launch(Intent.ACTION_DIAL, null),
                () -> launch("android.settings.SETTINGS", null));
        buttonRow(apps, "▣  Camera", "◎  Browser",
                () -> launch("android.media.action.IMAGE_CAPTURE", null),
                () -> launch(Intent.ACTION_VIEW, Uri.parse("https://www.google.com")));

        LinearLayout tools = card(root);
        addText(tools, "CONTROL CENTRE", 12, blue, true, 0);
        addText(tools, "Volume control and quick visual toggles.", 14, Color.LTGRAY, false, 6);
        TextView open = pill("Open Control Centre  →", Color.rgb(54, 104, 171));
        LinearLayout.LayoutParams op = new LinearLayout.LayoutParams(-1, dp(54));
        op.topMargin = dp(12); tools.addView(open, op);
        open.setOnClickListener(v -> showControls());

        LinearLayout info = card(root);
        addText(info, "BUILT FOR YOUR PHONE", 12, blue, true, 0);
        addText(info, android.os.Build.MODEL + "  •  Android " + android.os.Build.VERSION.RELEASE, 14, Color.WHITE, false, 8);
        addText(info, "No accessibility permission, root, or background service required.", 13, Color.LTGRAY, false, 6);

        nav();
    }

    void showControls() {
        base("CONTROL CENTRE  •  J8 EDITION");
        LinearLayout c = card(root);
        addText(c, "Quick controls", 23, Color.WHITE, true, 0);
        addText(c, "These switches are visual demo controls; they do not change Wi-Fi, Bluetooth, or airplane mode.", 13, Color.LTGRAY, false, 8);
        buttonRow(c, "Wi-Fi  •  Demo", "Bluetooth  •  Demo", () -> demo("Wi-Fi"), () -> demo("Bluetooth"));
        buttonRow(c, "Display", "Settings", () -> launch("android.settings.DISPLAY_SETTINGS", null), () -> launch("android.settings.SETTINGS", null));
        LinearLayout vol = card(root);
        addText(vol, "MEDIA VOLUME", 12, blue, true, 0);
        SeekBar seek = new SeekBar(this);
        seek.setMax(audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        seek.setProgress(audio.getStreamVolume(AudioManager.STREAM_MUSIC));
        vol.addView(seek);
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            public void onProgressChanged(SeekBar s, int p, boolean user) { if (user) audio.setStreamVolume(AudioManager.STREAM_MUSIC, p, 0); }
            public void onStartTrackingTouch(SeekBar s) {}
            public void onStopTrackingTouch(SeekBar s) {}
        });
        LinearLayout bright = card(root);
        addText(bright, "BRIGHTNESS PREVIEW", 12, blue, true, 0);
        SeekBar b = new SeekBar(this); b.setMax(100); b.setProgress(65); bright.addView(b);
        addText(bright, "Preview slider only. Use Android Settings to change screen brightness.", 12, Color.LTGRAY, false, 4);
        nav();
    }

    void demo(String name) {
        Toast.makeText(this, name + " is a visual demo toggle only.", Toast.LENGTH_SHORT).show();
    }

    void nav() {
        LinearLayout bar = horizontal();
        bar.setPadding(dp(8), dp(8), dp(8), dp(8));
        bar.setBackground(shape(Color.rgb(24,32,49), 18));
        TextView home = pill("Home", Color.rgb(52,87,139));
        TextView control = pill("Control", Color.rgb(52,87,139));
        TextView about = pill("About", Color.rgb(52,87,139));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(48), 1);
        p.setMargins(dp(3), 0, dp(3), 0);
        bar.addView(home, p); bar.addView(control, p); bar.addView(about, p);
        LinearLayout.LayoutParams outer = new LinearLayout.LayoutParams(-1, -2);
        outer.topMargin = dp(18); root.addView(bar, outer);
        home.setOnClickListener(v -> showHome());
        control.setOnClickListener(v -> showControls());
        about.setOnClickListener(v -> showAbout());
    }

    void showAbout() {
        base("ABOUT THIS EDITION");
        LinearLayout c = card(root);
        addText(c, "Made for Galaxy J8", 22, Color.WHITE, true, 0);
        addText(c, "This app is a lightweight iOS-inspired Android UI shell. It runs as a normal app on Android 8.0 and newer.", 14, Color.LTGRAY, false, 10);
        addText(c, "It does not run iOS apps, replace Android, or bypass iDroid v0.8 CPU requirements. The original iDroid engine cannot be made compatible with the J8's unsupported Cortex-A53 CPU by changing app code.", 14, Color.WHITE, false, 10);
        addText(c, "Volume slider controls Android media volume. Brightness and connectivity switches are previews only.", 13, Color.LTGRAY, false, 10);
        nav();
    }
}
