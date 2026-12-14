package com.gaur.center;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    private int dp(float n) { return (int)(n * getResources().getDisplayMetrics().density); }
    private void add(LinearLayout root, String label, Runnable action) {
        Button b = new Button(this); b.setText(label); b.setAllCaps(false);
        root.addView(b, new LinearLayout.LayoutParams(-1, dp(54)));
        b.setOnClickListener(v -> action.run());
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this); root.setOrientation(1); root.setPadding(dp(22),dp(28),dp(22),dp(18));
        root.setBackgroundColor(0xfff3f6fb);
        TextView title = new TextView(this); title.setText("Gaur Center"); title.setTextSize(30); title.setTextColor(0xff111827);
        root.addView(title);
        TextView desc = new TextView(this); desc.setText("OnePlus-inspired Control Centre • One UI-inspired notifications and volume"); desc.setTextSize(14); desc.setTextColor(0xff526174); desc.setPadding(0,dp(8),0,dp(18)); root.addView(desc);
        add(root,"1. Allow display over other apps",()->{ if(!Settings.canDrawOverlays(this)) startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:"+getPackageName()))); });
        add(root,"2. Enable notification access",()->startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")));
        add(root,"3. Enable Accessibility for volume keys (optional)",()->startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
        add(root,"Start Gaur Center",()->{ if(Settings.canDrawOverlays(this)) { startService(new Intent(this,PanelService.class)); finish(); } else startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName()))); });
        TextView note = new TextView(this); note.setText("\nGesture handles sit at the far left and right edges. Swipe down on the left edge for Control Centre and on the right edge for notifications. Accessibility is optional and only used to detect volume-key presses. Android does not let ordinary apps completely disable Samsung's native shade or replace all system UI."); note.setTextSize(13); note.setTextColor(0xff526174); root.addView(note);
        setContentView(root);
    }
}