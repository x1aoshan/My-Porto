import java.util.ArrayList;
import java.util.LinkedList;

class KamarNode {
    String kodeKamar;
    KamarNode prev, next;

    KamarNode(String kodeKamar) {
        this.kodeKamar = kodeKamar;
        this.prev = null;
        this.next = null;
    }
}

class DoublyLinkedListKamar {
    KamarNode head, tail;

    public void add(String kodeKamar) {
        KamarNode baru = new KamarNode(kodeKamar);
        if (head == null) {
            head = tail = baru;
        } else {
            tail.next = baru;
            baru.prev = tail;
            tail = baru;
        }
    }

    public boolean contains(String kodeKamar) {
        KamarNode current = head;
        while (current != null) {
            if (current.kodeKamar.equals(kodeKamar)) {
                return true;
            }
            current = current.next;
        }
        return false;
    }

    public ArrayList<String> toList() {
        ArrayList<String> hasil = new ArrayList<>();
        KamarNode current = head;
        while (current != null) {
            hasil.add(current.kodeKamar);
            current = current.next;
        }
        return hasil;
    }
}

public class ketersediaanKamar {
    static DoublyLinkedListKamar semuaKamar = new DoublyLinkedListKamar();
    static DoublyLinkedListKamar kamarTerpakai = new DoublyLinkedListKamar();

    public static void tambahKamar() {
        for (int i = 1; i <= 20; i++) {
            semuaKamar.add("A" + i);
        }
        for (int i = 1; i <= 15; i++) {
            semuaKamar.add("B" + i);
        }
        for (int i = 1; i <= 8; i++) {
            semuaKamar.add("C" + i);
        }
    }

    public static boolean kamarTersedia(String kodeKamar) {
        return semuaKamar.contains(kodeKamar) && !kamarTerpakai.contains(kodeKamar);
    }

    public static void pakaiKamar(String kodeKamar) {
        if (kamarTersedia(kodeKamar)) {
            kamarTerpakai.add(kodeKamar);
            System.out.println("Kamar " + kodeKamar + " berhasil dipesan.");
        } else {
            System.out.println("Kamar " + kodeKamar + " tidak tersedia.");
        }
    }

    public static void tampilkanKetersediaan(String tipeKamar) {
        ArrayList<String> tersedia = new ArrayList<>();
        ArrayList<String> dipesan = new ArrayList<>();

        for (String kamar : semuaKamar.toList()) {
            if (kamar.startsWith(tipeKamar)) {
                if (!kamarTerpakai.contains(kamar)) {
                    tersedia.add(kamar);
                } else {
                    dipesan.add(kamar);
                }
            }
        }

        System.out.println("Kamar tersedia (" + tipeKamar + "): " + tersedia);
        System.out.println("Kamar sudah dipesan (" + tipeKamar + "): " + dipesan);
    }
    public static void batalPakaiKamar(String kodeKamar) {
    if (kamarTerpakai.contains(kodeKamar)) {
        KamarNode current = kamarTerpakai.head;
        while (current != null) {
            if (current.kodeKamar.equals(kodeKamar)) {
                if (current.prev != null) {
                    current.prev.next = current.next;
                } else {
                    kamarTerpakai.head = current.next;
                }
                if (current.next != null) {
                    current.next.prev = current.prev;
                } else {
                    kamarTerpakai.tail = current.prev;
                }
                break;
            }
            current = current.next;
        }
    }
}
}