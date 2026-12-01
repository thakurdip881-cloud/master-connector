package com.masterconnector.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

/** ⏰ #38 फ़ोन का अलार्म अपने-आप: follow-up वाले दिन सुबह 10 बजे घंटी + सूचना (फ़्री, बिना इंटरनेट) */
public class AlarmReceiver extends BroadcastReceiver {
    static final String CH = "mc_alarm";

    /** at <= अभी → पुराना अलार्म हटाओ; एक ग्राहक = एक id (नया अलार्म पुराने की जगह लेता है) */
    public static void set(Context c, int id, long at, String title) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, AlarmReceiver.class).putExtra("t", title).putExtra("id", id);
        PendingIntent pi = PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (at <= System.currentTimeMillis()) { am.cancel(pi); return; }
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        else am.set(AlarmManager.RTC_WAKEUP, at, pi);
    }

    @Override
    public void onReceive(Context c, Intent in) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Uri snd = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (snd == null) snd = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CH, "⏰ follow-up अलार्म", NotificationManager.IMPORTANCE_HIGH);
            ch.setSound(snd, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(c, CH);
        } else {
            b = new Notification.Builder(c).setSound(snd).setPriority(Notification.PRIORITY_HIGH).setVibrate(new long[]{0, 600, 300, 600});
        }
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_IMMUTABLE);
        String t = in.getStringExtra("t");
        b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
         .setContentTitle("⏰ MASTER CONNECTOR")
         .setContentText(t == null ? "आज का follow-up" : t)
         .setContentIntent(pi).setAutoCancel(true);
        try { nm.notify(5000 + (in.getIntExtra("id", 0) & 0xFFF), b.build()); } catch (Exception e) { }
    }
}
