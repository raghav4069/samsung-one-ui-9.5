package dev.raghav.idroidj8checker;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.os.Environment;
import android.os.StatFs;
import android.graphics.Color;
import android.graphics.Typeface;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.Locale;

public class MainActivity extends Activity {
    private int dp(float value) { return (int)(value * getResources().getDisplayMetrics().density + 0.5f); }

    private TextView text(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return t;
    }

    private void addLine(LinearLayout parent, String value, int size, int color, boolean bold, int top) {
        TextView t = text(value, size, color, bold);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = dp(top);
        parent.addView(t, p);
    }

    private LinearLayout card(LinearLayout parent) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(18), dp(16), dp(18), dp(16));
        box.setBackgroundColor(Color.rgb(29, 39, 58));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = dp(12);
        parent.addView(box, p);
        return box;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(12, 18, 30));
        getWindow().setNavigationBarColor(Color.rgb(12, 18, 30));
        getWindow().getDecorView().setSystemUiVisibility(0);

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(Color.rgb(12, 18, 30));
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(20), dp(28), dp(20), dp(28));
        scroll.addView(root);

        addLine(root, "iDroid", 32, Color.WHITE, true, 0);
        addLine(root, "J8 COMPATIBILITY CHECKER", 12, Color.rgb(133, 190, 255), true, 4);
        addLine(root, "A device information tool for the iDroid v0.8 requirements.", 14, Color.rgb(205, 214, 228), false, 12);

        String model = Build.MANUFACTURER + " " + Build.MODEL;
        String[] abis = Build.SUPPORTED_ABIS;
        String abi = abis.length > 0 ? join(abis) : Build.CPU_ABI;
        ActivityManagerInfo memory = memoryInfo();
        StatFs stat = new StatFs(Environment.getDataDirectory().getPath());
        long freeGb = stat.getAvailableBytes() / (1024L * 1024L * 1024L);

        LinearLayout device = card(root);
        addLine(device, "THIS DEVICE", 12, Color.rgb(133,190,255), true, 0);
        addLine(device, model, 20, Color.WHITE, true, 8);
        addLine(device, "Android " + Build.VERSION.RELEASE + "  •  API " + Build.VERSION.SDK_INT, 14, Color.LTGRAY, false, 6);
        addLine(device, "Supported ABIs: " + abi, 13, Color.LTGRAY, false, 6);
        addLine(device, String.format(Locale.US, "RAM: %.1f GB total", memory.totalGb), 14, Color.LTGRAY, false, 6);
        addLine(device, "Free internal storage: " + freeGb + " GB", 14, Color.LTGRAY, false, 6);

        boolean isJ8 = Build.MODEL != null && Build.MODEL.toLowerCase(Locale.US).contains("j8");
        LinearLayout result = card(root);
        addLine(result, "iDROID v0.8 RESULT", 12, Color.rgb(133,190,255), true, 0);
        addLine(result, isJ8 ? "NOT COMPATIBLE" : "REQUIREMENTS NEED MANUAL VERIFICATION", 19,
                isJ8 ? Color.rgb(255,145,145) : Color.rgb(255,211,125), true, 8);
        if (isJ8) {
            addLine(result, "Galaxy J8 uses the Snapdragon 450 platform with Cortex-A53 CPU cores. iDroid v0.8 documents that older Cortex-A53/A73 cores lack the required LSE atomic instructions and are unsupported.", 14, Color.WHITE, false, 10);
            addLine(result, "This is a hardware limitation, not a setting that can be switched off. A slower mode, smaller APK, or compressed files cannot create LSE instructions. The J8 cannot host iDroid v0.8.", 14, Color.LTGRAY, false, 10);
        } else {
            addLine(result, "This checker reports basic Android device details only. It does not perform a verified CPU LSE or kernel-capability test. Check the upstream iDroid requirements before attempting installation.", 14, Color.WHITE, false, 10);
        }

        LinearLayout requirements = card(root);
        addLine(requirements, "PUBLISHED iDROID v0.8 REQUIREMENTS", 12, Color.rgb(133,190,255), true, 0);
        addLine(requirements, "• ARM64 CPU with LSE atomics", 14, Color.WHITE, false, 10);
        addLine(requirements, "• Supported Linux kernel configuration/version", 14, Color.WHITE, false, 6);
        addLine(requirements, "• 6 GB RAM minimum for iOS (8 GB recommended; 4 GB experimental)", 14, Color.WHITE, false, 6);
        addLine(requirements, "• 50 GB free storage", 14, Color.WHITE, false, 6);
        addLine(requirements, "• Android 10 uses CPU rendering; Vulkan acceleration requires Android 11+", 14, Color.WHITE, false, 6);

        LinearLayout limits = card(root);
        addLine(limits, "WHAT CAN BE OPTIMIZED?", 12, Color.rgb(133,190,255), true, 0);
        addLine(limits, "App download size and the checker's memory use can be kept small. Those changes only make this checker lighter; they do not make iDroid compatible.", 14, Color.WHITE, false, 10);
        addLine(limits, "What cannot be reduced by an app update: the CPU's missing LSE instructions and the required kernel support. These are host-device capabilities.", 14, Color.LTGRAY, false, 10);
        addLine(limits, "J8 verdict: checker runs on the phone; iDroid v0.8 does not.", 14, Color.rgb(255,190,150), true, 10);

        addLine(root, "This is an informational checker, not an iOS emulator and not an installer. No special permissions or background services are used.", 12, Color.rgb(170,181,199), false, 18);
        addLine(root, "Upstream requirements: github.com/tiann/iDroid (v0.8)", 12, Color.rgb(133,190,255), false, 8);
        setContentView(scroll);
    }

    private String join(String[] values) {
        StringBuilder out = new StringBuilder();
        for (String value : values) { if (out.length() > 0) out.append(", "); out.append(value); }
        return out.toString();
    }

    private static class ActivityManagerInfo { double totalGb; }

    private ActivityManagerInfo memoryInfo() {
        android.app.ActivityManager.MemoryInfo info = new android.app.ActivityManager.MemoryInfo();
        ((android.app.ActivityManager)getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(info);
        ActivityManagerInfo result = new ActivityManagerInfo();
        result.totalGb = info.totalMem / (1024.0 * 1024.0 * 1024.0);
        return result;
    }
}
