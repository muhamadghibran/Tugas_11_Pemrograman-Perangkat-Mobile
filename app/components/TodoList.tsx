import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Todo,
  addTodo,
  deleteTodo,
  getTodos,
  initDB,
  updateTodo,
} from "../services/todoService";

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "done" | "active">("all");

  const filteredTodos = todos.filter((t: Todo) => {
    if (filter === "done") return t.done === 1;
    if (filter === "active") return t.done === 0;
    return true;
  });

  useEffect(() => {
    (async () => {
      try {
        await initDB();
        await reload();
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  async function reload() {
    const data = await getTodos();
    setTodos(data);
  }

  async function handleAddOrUpdate() {
    if (!text.trim()) return;
    try {
      if (editingId) {
        await updateTodo(editingId, { text: text.trim() });
        setEditingId(null);
      } else {
        await addTodo(text.trim());
      }
      setText("");
      await reload();
    } catch (e) {
      console.error(e);
    }
  }

  async function handleToggle(item: Todo) {
    try {
      await updateTodo(item.id!, { done: item.done ? 0 : 1 });
      await reload();
    } catch (e) {
      console.error(e);
    }
  }

  function startEdit(item: Todo) {
    setEditingId(item.id ?? null);
    setText(item.text);
  }

  function confirmDelete(item: Todo) {
    Alert.alert("Hapus Todo", "Yakin ingin menghapus?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTodo(item.id!);
            await reload();
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  }

  function renderItem({ item }: { item: Todo }) {
    return (
      <View style={styles.itemRow}>
        <TouchableOpacity
          onPress={() => handleToggle(item)}
          style={{ flex: 1 }}
        >
          <Text style={[styles.itemText, item.done ? styles.doneText : null]}>
            {item.text}
          </Text>
          {item.done === 1 && item.completed_at && (
            <Text style={styles.dateText}>
              Selesai pada: {item.completed_at}
            </Text>
          )}
        </TouchableOpacity>
        <Button title="Edit" onPress={() => startEdit(item)} />
        <View style={{ width: 8 }} />
        <Button
          color="#d9534f"
          title="Del"
          onPress={() => confirmDelete(item)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todo (SQLite)</Text>
      <View style={styles.inputRow}>
        <TextInput
          placeholder="Tulis todo..."
          value={text}
          onChangeText={setText}
          style={styles.input}
        />
        <Button
          title={editingId ? "Simpan" : "Tambah"}
          onPress={handleAddOrUpdate}
        />
      </View>

      <View style={styles.filterContainer}>
        <FilterButton
          title="Semua"
          active={filter === "all"}
          onPress={() => setFilter("all")}
        />
        <FilterButton
          title="Selesai"
          active={filter === "done"}
          onPress={() => setFilter("done")}
        />
        <FilterButton
          title="Belum"
          active={filter === "active"}
          onPress={() => setFilter("active")}
        />
      </View>

      <FlatList
        data={filteredTodos}
        keyExtractor={(i: Todo) => String(i.id)}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: "center", marginTop: 20, color: "#666" }}>
            Belum ada todo.
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 8,
    marginRight: 8,
    borderRadius: 6,
  },
  itemRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  itemText: { fontSize: 16 },
  doneText: { textDecorationLine: "line-through", color: "#999" },
  dateText: { fontSize: 12, color: "#888", marginTop: 2 },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
});
function FilterButton({
  title,
  active,
  onPress,
}: {
  title: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: active ? "#2196F3" : "white",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 2,
        elevation: 2,
        minWidth: 80,
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: active ? "white" : "#2196F3",
          fontWeight: "bold",
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}
