import { AfterViewInit, Component } from '@angular/core';
import * as L from 'leaflet';

// 1. Definisikan Ikon Kustom Leaflet (Jika ingin menggunakan ikon kustom)
  const ICON = {
    iconSize: [40, 40] as L.PointTuple, 
    iconAnchor: [19, 38] as L.PointTuple, 
    popupAnchor: [0, -38] as L.PointTuple 
};

@Component({
  selector: 'app-maps-show-waypoint',
  imports: [],
  templateUrl: './maps-show-waypoint.html',
  styleUrl: './maps-show-waypoint.css',
})
export class MapsShowWaypoint implements AfterViewInit {
  private map!: L.Map;

  public waypoints = [
    { lat: -0.918210, 
      lon: 119.908562, 
      alamat: "Mutiara Airport, Jalan Mebere, Mebere, Kecamatan Mantikulore, Palu, Central Sulawesi, Sulawesi, 94116, Indonesia",
      iconName: 'point4'
    },
    { lat: -0.906710, 
      lon: 119.843845, 
      alamat: "Balaroa, Kecamatan Ulujadi, Palu, Central Sulawesi, Sulawesi, 94226, Indonesia",
      iconName: 'point1'
    },
    { lat: -0.852299, 
      lon: 119.882298, 
      alamat: "Tondo, Kecamatan Mantikulore, Palu, Central Sulawesi, Sulawesi, 94119, Indonesia",
      iconName: 'point2'
    },
    { lat:  -0.751544, 
      lon: 119.862385, 
      alamat: "Padalosapajeko, Kecamatan Palu Utara, Palu, Central Sulawesi, Sulawesi, Indonesia",
      iconName: 'point3'
    },
  ];

  ngAfterViewInit(): void {
    this.initMap();
    this.addWaypoints();
    // 🔑 Panggil ini untuk mengatur pusat dan zoom yang tepat
    this.fitMapToBounds();
  }

  private initMap(): void {
    // 1. Inisialisasi peta tanpa setView eksplisit. Gunakan koordinat default Leaflet ([0, 0])
    //    karena nanti akan segera ditimpa oleh fitBounds().
    this.map = L.map('map').setView([0, 0], 2); 

    // 2. Tambahkan Tile Layer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors' 
    }).addTo(this.map);
  }

  private addWaypoints(): void {
    if (!this.map) return;
    
    this.waypoints.forEach(wp => {
      const coords: [number, number] = [wp.lat, wp.lon];

      // 🔑 1. Buat Ikon Kustom dari nama file di data
      const dynamicIcon = this.createCustomIcon(wp.iconName);
      
      const marker = L.marker(coords, { icon: dynamicIcon }).addTo(this.map);
      
      const popupContent = `
          <b>Lokasi:</b>
          <hr style="margin: 5px 0;">
          <strong>Lat:</strong> ${wp.lat.toFixed(6)}<br>
          <strong>Lon:</strong> ${wp.lon.toFixed(6)}<br>
          <hr style="margin: 5px 0;">
          <strong>Alamat:</strong> ${wp.alamat}
      `;
      
      marker.bindPopup(popupContent);
    });
  }
  
  /**
   * Menghitung batas (bounds) dari semua waypoint dan mengatur tampilan peta.
   */
  private fitMapToBounds(): void {
    if (this.waypoints.length === 0) return;
    
    // 1. Ambil semua koordinat
    const latLngs: L.LatLngExpression[] = this.waypoints.map(wp => [wp.lat, wp.lon]);
    
    // 2. Buat objek bounds dari semua koordinat
    const bounds = L.latLngBounds(latLngs);
    
    // 3. Paskan tampilan peta ke bounds ini
    this.map.fitBounds(bounds, { 
        padding: [50, 50], // Tambahkan padding (jarak tepi) agar marker tidak mepet batas
        maxZoom: 16 // Batasi zoom agar tidak terlalu dekat jika waypoint terlalu berdekatan
    });
  }

  createCustomIcon(filename: string): L.Icon {
    return L.icon({
        iconUrl: `/assets/img/${filename}.png`,
        ...ICON // Spread operator untuk menggunakan properti umum
    });
  }
}
