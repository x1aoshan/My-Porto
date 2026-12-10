import java.util.Queue;
import java.util.LinkedList;

public class QueuePemesanan extends ketersediaanKamar {
    private LinkedList<String> queue = new LinkedList<>();

    public void enqueue(String kodeKamar) {
        queue.add(kodeKamar);
    }

    public String dequeue() {
        return queue.poll();
    }

    public boolean isEmpty() {
        return queue.isEmpty();
    }

    public void tampilkanAntrian() {
        System.out.println("Antrian pemesanan: " + queue);
    }
}