public class riwayatAksi {
    private String jenisAksi;
    private jenisKamar kamar;
    private Pelanggan pelanggan;

    public riwayatAksi(String jenisAksi, jenisKamar kamar, Pelanggan pelanggan) {
        this.jenisAksi = jenisAksi;
        this.kamar = kamar;
        this.pelanggan = pelanggan;
    }

    public String getJenisAksi() {
        return jenisAksi;
    }

    public jenisKamar getKamar() {
        return kamar;
    }

    public Pelanggan getPelanggan() {
        return pelanggan;
    }
}