public abstract class layananTambahan {
    protected String tambahLayanan;
    protected double hargaNormal;

    public layananTambahan(String tambahLayanan) {
        this.tambahLayanan = tambahLayanan;
    }

    public String getNamaLayanan() {
        return tambahLayanan;
    }

    public double getHarga() {
        return totalHarga();
    }

    public abstract double totalHarga();

    public abstract void displayLayanan();

    public static class layananBreakfast extends layananTambahan {
        public layananBreakfast(String tambahLayanan) {
            super(tambahLayanan);
        }

        public void displayLayanan() {
            System.out.println("Layanan Tambahan: " + tambahLayanan);
            System.out.println("Harga: Rp " + totalHarga());
        }

        public double totalHarga() {
            return hargaNormal = 150000;
        }
    }

    public static class layananEarlyCheck extends layananTambahan {
        public layananEarlyCheck(String tambahLayanan) {
            super(tambahLayanan);
        }

        public void displayLayanan() {
            System.out.println("Layanan Tambahan: " + tambahLayanan);
            System.out.println("Harga: Rp " + totalHarga());
        }

        public double totalHarga() {
            return hargaNormal = 200000;
        }
    }

    public static class layananLaundry extends layananTambahan {
        public layananLaundry(String tambahLayanan) {
            super(tambahLayanan);
        }

        public void displayLayanan() {
            System.out.println("Layanan Tambahan: " + tambahLayanan);
            System.out.println("Harga: Rp " + totalHarga());
        }

        public double totalHarga() {
            return hargaNormal = 30000;
        }
    }

    public static class layananCarRental extends layananTambahan {
        public layananCarRental(String tambahLayanan) {
            super(tambahLayanan);
        }

        public void displayLayanan() {
            System.out.println("Layanan Tambahan: " + tambahLayanan);
            System.out.println("Harga: Rp " + totalHarga());
        }

        public double totalHarga() {
            return hargaNormal = 300000;
        }
    }
}
