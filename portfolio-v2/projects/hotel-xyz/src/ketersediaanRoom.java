import java.util.ArrayList;

public class ketersediaanRoom {
    static ArrayList<String> semuaKamar = new ArrayList<>();
    static ArrayList<String> kamarTerpakai = new ArrayList<>();

    public static void tambahKamar() {
        String[] tipeKamar = { "A", "B", "C" }; // A: Reguler, B: Deluxe, C: Suite
        for (int i = 0; i < tipeKamar.length; i++) {
            String tipe = tipeKamar[i];
            int jumlahKamar = (tipe.equals("A")) ? 20 : (tipe.equals("B")) ? 15 : 8;
            for (int j = 1; j <= jumlahKamar; j++) {
                semuaKamar.add(tipe + j);
            }   
        }
    }

    public static boolean tampilkanKamarTersedia(String kodeKamar) {
        return semuaKamar.contains(kodeKamar) && !kamarTerpakai.contains(kodeKamar);
        
    }

    public static void tandaiKamarTerpakai(String kodeKamar) {
        if (!kamarTerpakai.contains(kodeKamar)) {
            kamarTerpakai.add(kodeKamar);
            
        }
    }

    public static void tampilkanKetersediaan(String tipeKamar) {
        ArrayList<String> kamarTersedia = new ArrayList<>();
        ArrayList<String> kamarDipesan = new ArrayList<>();

        for (String kamar : semuaKamar) {
            if (kamar.startsWith(tipeKamar)) {
                if (!kamarTerpakai.contains(kamar)) {
                    kamarTersedia.add(kamar);
                } else {
                    kamarDipesan.add(kamar);
                }
            }
        }

        System.out.println("Ruangan tersedia: " + kamarTersedia.size() + " kamar");
        System.out.println(kamarTersedia);
        System.out.println("Ruangan dipesan: " + kamarDipesan.size() + " kamar");
        System.out.println(kamarDipesan);
    }
}