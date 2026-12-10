public abstract class jenisKamar {
    protected String jenis;
    protected double hargaNormal = 500000;
    protected int kapasitas;
    protected String nomorKamar;

    public jenisKamar(String jenis, int kapasitas, String nomorKamar) {
        this.jenis = jenis;
        this.kapasitas = kapasitas;
        this.nomorKamar = nomorKamar;
    }

    public abstract double totalHarga();

    public abstract void displayKamar();

    public static class kamarReguler extends jenisKamar {
        public kamarReguler(String jenis, int kapasitas, String nomorKamar) {
            super(jenis, kapasitas, nomorKamar);
        }

        public void displayKamar() {
            System.out.println("\nKamar Reguler.");
            System.out.println("Nomor Kamar: " + nomorKamar);
            System.out.println("Kapasitas: " + kapasitas);
            System.out.println("Fasilitas: \n- TV \n- AC \n- Bed");
            System.out.println("\nLayanan: \n- Breakfast \n- Swimming Pool");
            System.out.println("Tarif per malam: " + totalHarga());
        }

        public double totalHarga() {
            return hargaNormal;
        }
    }

    public static class kamarDeluxe extends jenisKamar {
        public kamarDeluxe(String jenis, int kapasitas, String nomorKamar) {
            super(jenis, kapasitas, nomorKamar);
        }

        public void displayKamar() {
            System.out.println("\nKamar Deluxe.");
            System.out.println("Nomor Kamar: " + nomorKamar);
            System.out.println("Kapasitas: " + kapasitas);
            System.out.println("Fasilitas: \n- TV \n- AC \n- Bed \n- Bathtub \n- Mini Refrigerator");
            System.out.println("\nLayanan: \n- Breakfast \n- Dinner \n- Swimming Pool");
            System.out.println("Tarif per malam: " + totalHarga());
        }

        public double totalHarga() {
            return hargaNormal * 2;
        }
    }

    public static class kamarSuite extends jenisKamar {
        public kamarSuite(String jenis, int kapasitas, String nomorKamar) {
            super(jenis, kapasitas, nomorKamar);
        }

        public void displayKamar() {
            System.out.println("\nKamar Suite.");
            System.out.println("Nomor Kamar: " + nomorKamar);
            System.out.println("Kapasitas: " + kapasitas);
            System.out.println("Fasilitas: \n- TV \n- AC \n- Bed \n- Bathtub \n- Refrigerator \n- Mini Karaoke");
            System.out.println("\nLayanan: \n- Breakfast \n- Dinner \n- Swimming Pool \n- Room Service");
            System.out.println("Tarif per malam: " + totalHarga());

        }

        public double totalHarga() {
            return hargaNormal * 5;
        }
    }
}