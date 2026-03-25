import { useState } from 'react';
import { Alert, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

const motivationMessages = [
  'Bugün güçlü başla, küçük bir adım bile ilerlemedir. 💪',
  'Pes etme! Her çaba seni hedefe yaklaştırır. 🚀',
  'Kendine inan, başarının anahtarı sende. ✨'
];

const relaxationTips = [
  '2 dakikalık derin nefes egzersizi dene. 🌿',
  'Omuzlarını gevşet ve boynunu nazikçe esnet. 🧘',
  'Gözlerini kapatıp 1 dakika sessiz kal. ☁️'
];

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX
    });
  }

  if (!Device.isDevice) {
    Alert.alert('Fiziksel cihaz gerekli', 'Bildirimler emülatörde her zaman çalışmayabilir.');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert('İzin reddedildi', 'Bildirim izni olmadan hatırlatmalar gönderilemez.');
    return false;
  }

  return true;
}

function randomOf(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export default function App() {
  const [statusText, setStatusText] = useState('Henüz bildirim planlanmadı.');

  const scheduleNotifications = async () => {
    const granted = await registerForPushNotificationsAsync();
    if (!granted) {
      return;
    }

    await Notifications.cancelAllScheduledNotificationsAsync();

    const dailyHours = [9, 13, 18];
    for (const hour of dailyHours) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Motivasyon zamanı',
          body: randomOf(motivationMessages)
        },
        trigger: {
          hour,
          minute: 0,
          repeats: true,
          type: Notifications.SchedulableTriggerInputTypes.DAILY
        }
      });
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Su molası 💧',
        body: 'Bir bardak su içmeyi unutma. Vücudun sana teşekkür edecek!'
      },
      trigger: {
        seconds: 2 * 60 * 60,
        repeats: true,
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL
      }
    });

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Rahatlama molası',
        body: randomOf(relaxationTips)
      },
      trigger: {
        hour: 21,
        minute: 0,
        repeats: true,
        type: Notifications.SchedulableTriggerInputTypes.DAILY
      }
    });

    setStatusText('Bildirimler ayarlandı: 09:00, 13:00, 18:00 motivasyon + 2 saatte bir su + 21:00 rahatlama.');
    Alert.alert('Hazır', 'Hatırlatmalar başarıyla planlandı.');
  };

  const clearNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    setStatusText('Tüm planlı bildirimler temizlendi.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Motivasyon Bildirim Uygulaması</Text>
        <Text style={styles.description}>
          Günün belirli saatlerinde motivasyon mesajı, düzenli su hatırlatması ve rahatlama önerileri gönderir.
        </Text>

        <TouchableOpacity style={styles.button} onPress={scheduleNotifications}>
          <Text style={styles.buttonText}>Bildirimleri Başlat</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={clearNotifications}>
          <Text style={styles.secondaryButtonText}>Bildirimleri Temizle</Text>
        </TouchableOpacity>

        <Text style={styles.status}>{statusText}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    padding: 20
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10
  },
  description: {
    fontSize: 15,
    color: '#334155',
    marginBottom: 20,
    lineHeight: 22
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600'
  },
  secondaryButton: {
    backgroundColor: '#E2E8F0'
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '600'
  },
  status: {
    marginTop: 8,
    color: '#475569',
    fontSize: 14,
    lineHeight: 20
  }
});
