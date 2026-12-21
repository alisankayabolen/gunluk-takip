# Günlük Takip

Sigara ve regl takibi için tek sayfalık, çevrimdışı çalışan bir web uygulaması.

- **Sigara günü uykudan uykuya sürer.** Uyurken uygulamaya saat girilir, sayaç o anda kapanır; gece içilen sigara önceki güne yazılır.
- Günlük hedef, aralık önerisi, 14 günlük grafik, ortalamalar ve paket fiyatından maliyet.
- Regl takvimi, ortalama döngü ve süre, sonraki dönem tahmini, faz göstergesi, semptom etiketleri.
- Verideki düzensizlikler için uyarı kartları ve genel bilgi bölümü (FIGO/ACOG ve CDC tanımlarına dayanır; tanı değildir).
- Sigara girişindeki mesajlar ayardan kapatılabilir; "sadece takip" seçiliyken uygulama azaltmaya ya da bırakmaya yönlendirmez.

Veriler yalnızca tarayıcıda (localStorage) saklanır, hiçbir sunucuya gönderilmez. Ayarlar bölümünden JSON yedek alınabilir ve geri yüklenebilir.

Android'de Chrome ile açıp menüden "Ana ekrana ekle" dendiğinde tam ekran ve çevrimdışı çalışır.
