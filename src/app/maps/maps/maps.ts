import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, NgZone } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './maps.html',
  styleUrls: ['./maps.css'],
})
export class Maps implements AfterViewInit {
  private map!: L.Map;
  private marker?: L.Marker; // Variabel untuk menyimpan penanda saat ini
  public clickedLat: number | null = null;
  public clickedLon: number | null = null;
  public addressDetails: string = 'Mencari alamat...'; // <-- Variabel untuk menampung alamat
  
  constructor(private ngZone: NgZone, private cd: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    // 1. Inisialisasi peta dan atur koordinat tengah serta level zoom awal
    // Koordinat yang digunakan (misalnya: 51.505, -0.09) adalah contoh.
    this.map = L.map('map').setView([-0.8970856, 119.8663171], 13);

    // 2. Tambahkan Tile Layer (dari OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      // Penting: Sertakan atribusi sesuai kebijakan OpenStreetMap
      attribution: '© OpenStreetMap contributors' 
    }).addTo(this.map);

    // inisialisasi marker awal
    this.addMarker([-0.8970856, 119.8663171]);

    // 3. Tambahkan Event Listener untuk Klik Peta
    this.map.on('click', (e) => this.onMapClick(e));
  }

  private addMarker(coords: [number, number]): void {
    // Hapus marker lama jika ada
    if (this.marker) {
      this.map.removeLayer(this.marker);
    }

    // Buat marker baru
    this.marker = L.marker(coords).addTo(this.map);
    this.marker.bindPopup(`Lat: ${coords[0].toFixed(6)}, Lon: ${coords[1].toFixed(6)}`).openPopup();
  }

  private onMapClick(e: L.LeafletMouseEvent): void {
    const lat = e.latlng.lat;
    const lon = e.latlng.lng;

    // 🔑 KUNCI: Bungkus modifikasi state di dalam ngZone.run()
    this.ngZone.run(() => {
      // A. Update Waypoint/Marker
      this.addMarker([lat, lon]);

      // B. Simpan dan Tampilkan Lat/Lon yang Diklik
      this.clickedLat = lat;
      this.clickedLon = lon;
      this.addressDetails = 'Mencari alamat...'; // Reset status alamat

      // Panggil fungsi untuk mendapatkan alamat dari koordinat
      this.getAddress(lat, lon);

      // C. Pastikan Angular melakukan detect changes
      this.cd.detectChanges();

      console.log(`Peta diklik pada: Lat ${lat.toFixed(6)}, Lon ${lon.toFixed(6)}`);
    });
  }

  private getAddress(lat: number, lon: number): void {
        // API Nominatim untuk Reverse Geocoding
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`;

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
              this.ngZone.run(() => {
                if (data.display_name) {
                  this.addressDetails = data.display_name;
                  // Anda juga bisa mengupdate pop-up marker di sini
                  this.updateMarkerPopup(data.display_name, lat, lon);
                } else {
                  this.addressDetails = 'Alamat tidak ditemukan.';
                }
                // Pastikan perubahan terdeteksi oleh Angular setelah update async
                try { this.cd.detectChanges(); } catch (e) { /* ignore */ }
              });
            })
            .catch(error => {
                this.ngZone.run(() => {
                    console.error('Reverse Geocoding Error:', error);
                this.addressDetails = 'Gagal memuat alamat.';
                try { this.cd.detectChanges(); } catch (e) { /* ignore */ }
                });
            });
    }

    private updateMarkerPopup(address: string, lat: number, lon: number): void {
        if (this.marker) {
            // Format koordinat
            const latText = lat.toFixed(6);
            const lonText = lon.toFixed(6);

            // Pop-up
            const popupContent = `
                <b>Lokasi Dipilih</b>
                <hr style="margin: 5px 0;">
                <strong>Lat:</strong> ${latText}<br>
                <strong>Lon:</strong> ${lonText}<br>
                <hr style="margin: 5px 0;">
                <strong>Alamat:</strong> ${address}
            `;
            this.marker.setPopupContent(popupContent).openPopup();
            console.log(`Alamat: ${address}`);
        }
    }
}
