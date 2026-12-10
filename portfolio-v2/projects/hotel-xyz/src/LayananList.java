public class LayananList {

    private class NodeLayanan {
        private String namaLayanan;
        private double harga;
        private NodeLayanan next;

        NodeLayanan(String namaLayanan, double harga) {
            this.namaLayanan = namaLayanan;
            this.harga = harga;
            this.next = null;
        }

        public String getNamaLayanan() {
            return namaLayanan;
        }

        public double getHarga() {
            return harga;
        }

        public NodeLayanan getNext() {
            return next;
        }

        public void setNext(NodeLayanan next) {
            this.next = next;
        }

        void tampilkan() {
            System.out.println("Layanan: " + namaLayanan + ", Harga: Rp" + harga);
        }
    }

    private NodeLayanan head;

    public void tambahLayanan(String nama, double harga) {
        NodeLayanan layananBaru = new NodeLayanan(nama, harga);
        if (head == null) {
            head = layananBaru;
        } else {
            NodeLayanan current = head;
            while (current.getNext() != null) {
                current = current.getNext();
            }
            current.setNext(layananBaru);
        }
    }

    public void tampilkanSemua() {
        if (head == null) {
            System.out.println("Tidak ada layanan tambahan.");
            return;
        }

        NodeLayanan current = head;
        System.out.println("Daftar Layanan Tambahan:");
        while (current != null) {
            current.tampilkan();
            current = current.getNext();
        }
    }
}