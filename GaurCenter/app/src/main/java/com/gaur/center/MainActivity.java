package com.gaur.center;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    private int dp(float n){return (int)(n*getResources().getDisplayMetrics().density);}
    private SharedPreferences prefs(){return getSharedPreferences("gaur_center_settings",MODE_PRIVATE);}
    private LinearLayout root;
    private void add(String label,Runnable action){
        Button b=new Button(this);b.setText(label);b.setAllCaps(false);
        root.addView(b,new LinearLayout.LayoutParams(-1,dp(50)));b.setOnClickListener(v->action.run());
    }
    private void heading(String value){TextView t=new TextView(this);t.setText(value);t.setTextSize(15);t.setTextColor(0xff1d4ed8);t.setPadding(0,dp(12),0,dp(5));root.addView(t);}
    private void choose(String title,String key,String[] values,String fallback){
        String current=prefs().getString(key,fallback);int selected=0;
        for(int i=0;i<values.length;i++)if(values[i].equals(current))selected=i;
        new AlertDialog.Builder(this).setTitle(title).setSingleChoiceItems(values,selected,(d,w)->{prefs().edit().putString(key,values[w]).apply();d.dismiss();recreate();}).setNegativeButton("Cancel",null).show();
    }
    private void chooseInt(String title,String key,String[] labels,int[] values,int fallback){
        int current=prefs().getInt(key,fallback),selected=0;for(int i=0;i<values.length;i++)if(values[i]==current)selected=i;
        new AlertDialog.Builder(this).setTitle(title).setSingleChoiceItems(labels,selected,(d,w)->{prefs().edit().putInt(key,values[w]).apply();d.dismiss();recreate();}).setNegativeButton("Cancel",null).show();
    }
    private void chooseColor(){
        String[] labels={"Frosted white","Midnight","Ocean blue","Lavender","Mint"};
        int[] colors={0xfff4f6fa,0xff202638,0xffdcecff,0xffeee7ff,0xffddf7ee};
        int selected=0;int current=prefs().getInt("volume_color",colors[0]);for(int i=0;i<colors.length;i++)if(colors[i]==current)selected=i;
        new AlertDialog.Builder(this).setTitle("Volume panel color").setSingleChoiceItems(labels,selected,(d,w)->{prefs().edit().putInt("volume_color",colors[w]).apply();d.dismiss();}).setNegativeButton("Cancel",null).show();
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        root=new LinearLayout(this);root.setOrientation(1);root.setPadding(dp(20),dp(22),dp(20),dp(18));root.setBackgroundColor(0xfff3f6fb);
        TextView title=new TextView(this);title.setText("Gaur Center");title.setTextSize(30);title.setTextColor(0xff111827);root.addView(title);
        TextView sub=new TextView(this);sub.setText("Control Centre • Notifications • Volume panel");sub.setTextSize(14);sub.setTextColor(0xff526174);sub.setPadding(0,dp(6),0,dp(12));root.addView(sub);
        heading("Permissions");
        add("Allow display over other apps",()->{if(!Settings.canDrawOverlays(this))startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));});
        add("Enable notification access",()->startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")));
        add("Accessibility for volume keys (optional)",()->startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
        heading("Volume panel appearance");
        add("Position: "+prefs().getString("volume_position","Right"),()->choose("Volume position","volume_position",new String[]{"Right","Left"},"Right"));
        add("Size: "+prefs().getString("volume_size","Medium"),()->choose("Volume size","volume_size",new String[]{"Small","Medium","Large"},"Medium"));
        add("Color",this::chooseColor);
        add("Animation speed: "+prefs().getInt("volume_anim",180)+" ms",()->chooseInt("Animation speed","volume_anim",new String[]{"Off","Fast","Normal","Slow"},new int[]{0,120,180,400},180));
        add("Auto-close timer: "+(prefs().getInt("volume_timeout",0)==0?"Off":prefs().getInt("volume_timeout",0)+" ms"),()->chooseInt("Auto-close timer","volume_timeout",new String[]{"Off","2 seconds","3.5 seconds","5 seconds","8 seconds"},new int[]{0,2000,3500,5000,8000},0));
        heading("Panels");
        add("Start / restart Gaur Center",()->{if(Settings.canDrawOverlays(this)){startService(new Intent(this,PanelService.class));}else startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));});
        TextView note=new TextView(this);note.setText("\nSwipe down from the left edge for Control Centre and right edge for notifications. Enable Notification access to populate notifications. Android 10 does not allow ordinary apps to fully replace or block Samsung's native shade.");note.setTextSize(13);note.setTextColor(0xff526174);root.addView(note);
        setContentView(root);
    }
}