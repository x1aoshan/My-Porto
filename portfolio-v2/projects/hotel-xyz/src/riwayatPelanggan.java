import java.util.*;;

public class riwayatPelanggan {
    private static ArrayList<String> riwayatPel = new ArrayList<>();

    public static void tambahRiwayat(String dataTransaksi) {
        riwayatPel.add(dataTransaksi);

    }

    public static void tampilkanRiwayat() {
        System.out.println();
        System.out.println("======= Riwayat Transaksi Pelanggan =======");
        if (riwayatPel.isEmpty()) {
            System.out.println("Belum ada transaksi yang tercatat.");
        } else {
            for (int i = 0; i < riwayatPel.size(); i++) {
                System.out.println();
                System.out.println("Transaksi ke-" + (i + 1));
                System.out.println(riwayatPel.get(i));
            }
        }
        System.out.println();
    }
}
