package com.gaur.center;

import android.app.Service;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioManager;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

public class PanelService extends Service {
    public static final String ACTION_VOLUME="com.gaur.center.VOLUME";
    private WindowManager wm;
    private final List<View> handles=new ArrayList<>();
    private View panel;
    private AudioManager audio;
    private int dp(float x){return (int)(x*getResources().getDisplayMetrics().density);}
    private android.content.SharedPreferences prefs(){return getSharedPreferences("gaur_center_settings",MODE_PRIVATE);}
    private int type(){return Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE;}
    @Override public void onCreate(){super.onCreate();wm=(WindowManager)getSystemService(WINDOW_SERVICE);audio=(AudioManager)getSystemService(AUDIO_SERVICE);
        if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=new NotificationChannel("gaur_center_active","Gaur Center",NotificationManager.IMPORTANCE_MIN);((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);}
        Notification.Builder nb=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,"gaur_center_active"):new Notification.Builder(this);
        nb.setSmallIcon(android.R.drawable.ic_menu_view).setContentTitle("Gaur Center is active").setContentText("Edge gestures are ready").setOngoing(true);
        startForeground(41,nb.build()); addHandle(true); addHandle(false);}
    @Override public int onStartCommand(Intent i,int flags,int id){
        if(i!=null && ACTION_VOLUME.equals(i.getAction())) showVolume(i.getIntExtra("direction",0));
        return START_STICKY;
    }
    @Override public IBinder onBind(Intent i){return null;}
    private WindowManager.LayoutParams lp(int w,int h,int gravity,int flags){WindowManager.LayoutParams p=new WindowManager.LayoutParams(w,h,type(),flags,PixelFormat.TRANSLUCENT);p.gravity=gravity;return p;}
    private void addHandle(boolean left){
        View v=new View(this); v.setBackgroundColor(Color.TRANSPARENT);
        WindowManager.LayoutParams p=lp(dp(64),-1,(left?Gravity.LEFT:Gravity.RIGHT)|Gravity.TOP,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN);
        p.x=0;p.y=0; wm.addView(v,p); handles.add(v);
        v.setOnTouchListener(new View.OnTouchListener(){float y0,x0; public boolean onTouch(View view,MotionEvent e){
            if(e.getAction()==MotionEvent.ACTION_DOWN){y0=e.getRawY();x0=e.getRawX();return true;}
            if(e.getAction()==MotionEvent.ACTION_UP){float dy=e.getRawY()-y0;float dx=Math.abs(e.getRawX()-x0); if(dy>dp(38)&&dx<dp(150)){if(left)showControl();else showNotifications();}return true;} return true;
        }});
    }
    private GradientDrawable bg(int color,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
    private TextView text(String s,int size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);t.setPadding(dp(14),dp(10),dp(14),dp(10));return t;}
    private LinearLayout column(){LinearLayout l=new LinearLayout(this);l.setOrientation(1);l.setPadding(dp(18),dp(24),dp(18),dp(22));l.setBackground(bg(0xfff4f6fa,28));return l;}
    private void showControl(){
        LinearLayout root=column();root.addView(text("Gaur Center",27,0xff111827,true));root.addView(text("Monday  •  Quick controls",14,0xff657184,false));
        String[] tiles={"Wi-Fi","Bluetooth","Mobile data","Airplane mode","Flashlight","Do not disturb","Location","Auto-rotate"};
        for(int row=0;row<4;row++){LinearLayout r=new LinearLayout(this);for(int c=0;c<2;c++){TextView tile=text("●  "+tiles[row*2+c],16,Color.WHITE,true);tile.setGravity(Gravity.CENTER_VERTICAL);tile.setBackground(bg(0xff2868df,22));LinearLayout.LayoutParams q=new LinearLayout.LayoutParams(0,dp(66),1);q.setMargins(dp(4),dp(4),dp(4),dp(4));r.addView(tile,q);}root.addView(r);}
        root.addView(text("Brightness",15,0xff263244,true));SeekBar brightness=new SeekBar(this);brightness.setMax(100);brightness.setProgress(70);root.addView(brightness);
        TextView volume=text("Volume settings  ›",16,0xff1d4ed8,true);root.addView(volume);volume.setOnClickListener(v->showVolume(0));
        root.addView(closeButton());show(root);
    }
    private void showNotifications(){
        LinearLayout root=column();root.addView(text("Notifications",27,0xff111827,true));root.addView(text("One UI-inspired notification panel",13,0xff657184,false));
        List<String> items=new ArrayList<>(NotificationCaptureService.ITEMS);
        if(items.isEmpty())root.addView(text("No notifications captured yet. Enable Notification access in Gaur Center settings.",15,0xff657184,false));
        else for(String item:items){TextView card=text(item,15,0xff202938,false);card.setBackground(bg(Color.WHITE,18));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.setMargins(0,dp(5),0,dp(5));root.addView(card,p);}
        root.addView(closeButton());show(root);
    }
    private void showVolume(int direction){
        if(direction!=0){int cur=audio.getStreamVolume(AudioManager.STREAM_MUSIC);audio.setStreamVolume(AudioManager.STREAM_MUSIC,Math.max(0,Math.min(audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC),cur+direction)),0);}
        showCompactVolume();
    }
    private void showCompactVolume(){
        LinearLayout root=new LinearLayout(this);root.setOrientation(1);root.setPadding(dp(14),dp(10),dp(14),dp(10));root.setBackground(bg(prefs().getInt("volume_color",0xfff4f6fa),24));
        LinearLayout header=new LinearLayout(this);header.setGravity(Gravity.CENTER_VERTICAL);
        TextView title=text("Media volume",16,0xff111827,true);header.addView(title,new LinearLayout.LayoutParams(0,-2,1));
        TextView expand=text("More  ⌄",13,0xff1d4ed8,true);header.addView(expand);root.addView(header);
        SeekBar media=new SeekBar(this);media.setMax(audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC));media.setProgress(audio.getStreamVolume(AudioManager.STREAM_MUSIC));root.addView(media);
        media.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onProgressChanged(SeekBar b,int p,boolean u){if(u)audio.setStreamVolume(AudioManager.STREAM_MUSIC,p,0);}public void onStartTrackingTouch(SeekBar b){}public void onStopTrackingTouch(SeekBar b){}});
        TextView close=text("×",22,0xff657184,true);close.setGravity(Gravity.CENTER);root.addView(close);
        expand.setOnClickListener(v->showExpandedVolume());close.setOnClickListener(v->hidePanel());
        showVolumeWindow(root,volumeWidth(),WindowManager.LayoutParams.WRAP_CONTENT,volumeGravity());
    }
    private void showExpandedVolume(){
        LinearLayout root=column();root.setBackground(bg(prefs().getInt("volume_color",0xfff4f6fa),28));root.setPadding(dp(16),dp(14),dp(16),dp(14));
        LinearLayout header=new LinearLayout(this);header.setGravity(Gravity.CENTER_VERTICAL);
        header.addView(text("Sound & vibration",19,0xff111827,true),new LinearLayout.LayoutParams(0,-2,1));
        TextView collapse=text("Less  ⌃",13,0xff1d4ed8,true);header.addView(collapse);root.addView(header);
        addSlider(root,"Media",AudioManager.STREAM_MUSIC);addSlider(root,"Ringtone",AudioManager.STREAM_RING);addSlider(root,"Notifications",AudioManager.STREAM_NOTIFICATION);addSlider(root,"Alarm",AudioManager.STREAM_ALARM);
        TextView close=closeButton();root.addView(close);collapse.setOnClickListener(v->showCompactVolume());
        showVolumeWindow(root,volumeWidth(),WindowManager.LayoutParams.WRAP_CONTENT,volumeGravity());
    }
    private int volumeWidth(){String s=prefs().getString("volume_size","Medium");return dp("Small".equals(s)?250:("Large".equals(s)?340:300));}
    private int volumeGravity(){return "Left".equals(prefs().getString("volume_position","Right"))?Gravity.LEFT|Gravity.CENTER_VERTICAL:Gravity.RIGHT|Gravity.CENTER_VERTICAL;}
    private void showVolumeWindow(View v,int width,int height,int gravity){
        hidePanel();panel=v;
        int flags=WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN|WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH;
        WindowManager.LayoutParams p=lp(width,height,gravity,flags);p.x=dp(12);p.y=0;
        v.setOnTouchListener((view,event)->{if(event.getAction()==MotionEvent.ACTION_OUTSIDE){hidePanel();return true;}return false;});
        try{wm.addView(panel,p);v.setAlpha(0f);v.setScaleX(0.94f);v.setScaleY(0.94f);v.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(prefs().getInt("volume_anim",180)).start();
            int timeout=prefs().getInt("volume_timeout",0);if(timeout>0)v.postDelayed(()->{if(panel==v)hidePanel();},timeout);
        }catch(Exception ignored){panel=null;}
    }
    private void addSlider(LinearLayout root,String label,int stream){
        root.addView(text(label,15,0xff344054,true));SeekBar bar=new SeekBar(this);bar.setMax(audio.getStreamMaxVolume(stream));bar.setProgress(audio.getStreamVolume(stream));root.addView(bar);
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onProgressChanged(SeekBar b,int p,boolean u){if(u)audio.setStreamVolume(stream,p,0);}public void onStartTrackingTouch(SeekBar b){}public void onStopTrackingTouch(SeekBar b){}});
    }
    private TextView closeButton(){TextView b=text("Close",16,0xff1d4ed8,true);b.setGravity(Gravity.CENTER);b.setOnClickListener(v->hidePanel());return b;}
    private void show(View v){hidePanel();panel=v;WindowManager.LayoutParams p=lp(-1,-1,Gravity.TOP|Gravity.LEFT,WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN|WindowManager.LayoutParams.FLAG_DIM_BEHIND);p.dimAmount=0.30f;try{wm.addView(panel,p);}catch(Exception ignored){panel=null;}}
    private void hidePanel(){if(panel!=null){try{wm.removeView(panel);}catch(Exception ignored){}panel=null;}}
    @Override public void onDestroy(){hidePanel();for(View v:handles)try{wm.removeView(v);}catch(Exception ignored){}handles.clear();super.onDestroy();}
}