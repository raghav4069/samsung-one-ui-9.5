package com.gaur.center;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.app.Notification;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class NotificationCaptureService extends NotificationListenerService {
    public static final List<String> ITEMS = Collections.synchronizedList(new ArrayList<>());
    @Override public void onNotificationPosted(StatusBarNotification sbn) {
        Notification n=sbn.getNotification();
        CharSequence title=n.extras.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence text=n.extras.getCharSequence(Notification.EXTRA_TEXT);
        String line=(title==null?sbn.getPackageName():title.toString())+(text==null?"":"\n"+text);
        synchronized(ITEMS){ ITEMS.add(0,line); while(ITEMS.size()>20) ITEMS.remove(ITEMS.size()-1); }
    }
    @Override public void onNotificationRemoved(StatusBarNotification sbn) { }
}