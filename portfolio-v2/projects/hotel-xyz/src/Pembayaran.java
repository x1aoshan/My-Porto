public class Pembayaran {
    private Pelanggan pelanggan;
    private jenisKamar kamar;
    private layananTambahan tambahLayanan;
    private int lamaInap;
    protected double harga;

    public Pembayaran(Pelanggan pelanggan, jenisKamar kamar, int lamaInap, layananTambahan layanan) {
        this.pelanggan = pelanggan;
        this.kamar = kamar;
        this.lamaInap = lamaInap;
        this.tambahLayanan = layanan;
    }

    public double roomTotal() {
        return kamar.totalHarga() * lamaInap;
    }

    public double ServiceTotal() {
        return (kamar.totalHarga() * lamaInap) + (tambahLayanan.totalHarga());
    }

    public void RoomInvoice() {
        System.out.println("\nBukti Transaksi");
        System.out.println("============================");
        System.out.println("\nNama Pelanggan: " + pelanggan.getNama());
        System.out.println("No HP         : " + pelanggan.getnoTelp());
        System.out.println("Alamat        : " + pelanggan.getAlamat());
        System.out.println("\n----------------------------");

        kamar.displayKamar();

        System.out.println("\n----------------------------");
        System.out.println("\nLama Inap     : " + lamaInap + " malam");
        System.out.println("Total Bayar   : Rp " + roomTotal());
        System.out.println("\n============================");
    }

    public void withServiceVoice() {
        if (tambahLayanan == null) {
            System.out.println("Layanan tambahan tidak tersedia.");
            return;
        }
        System.out.println("\nBukti Transaksi");
        System.out.println("============================");
        System.out.println("\nNama Pelanggan: " + pelanggan.getNama());
        System.out.println("No HP         : " + pelanggan.getnoTelp());
        System.out.println("Alamat        : " + pelanggan.getAlamat());
        System.out.println("\n----------------------------");

        kamar.displayKamar();

        System.out.println("\n----------------------------");
        System.out.println("\nLama Inap     : " + lamaInap + " malam");
        tambahLayanan.displayLayanan();
        System.out.println("Total Bayar   : Rp " + ServiceTotal());
        System.out.println("\n============================");
    }
}
