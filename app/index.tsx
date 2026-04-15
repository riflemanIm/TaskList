import {
  useClearCompleted,
  useCreateTask,
  useDeleteTask,
  useTasks,
  useToggleTask,
} from "@/src/features/tasks/hooks/useTasks";
import type { Task } from "@/src/features/tasks/types";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Filter = "all" | "active" | "completed";

export default function TasksScreen() {
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const tasksQuery = useTasks();
  const createTask = useCreateTask();
  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();
  const clearCompleted = useClearCompleted();

  const handleAddTask = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;

    await createTask.mutateAsync({
      title: trimmed,
      completed: false,
      userId: 1,
    });

    setTitle("");
  };

  const tasks = tasksQuery.data ?? [];

  const filteredTasks = useMemo(() => {
    if (filter === "active") {
      return tasks.filter((task) => !task.completed);
    }

    if (filter === "completed") {
      return tasks.filter((task) => task.completed);
    }

    return tasks;
  }, [tasks, filter]);

  const totalCount = tasks.length;
  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.filter((task) => task.completed).length;

  if (tasksQuery.isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (tasksQuery.isError) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Не удалось загрузить задачи</Text>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }: { item: Task }) => (
    <View style={styles.taskRow}>
      <Pressable
        style={styles.taskMain}
        onPress={() =>
          toggleTask.mutate({
            id: item.id,
            completed: !item.completed,
          })
        }
      >
        <View style={[styles.status, item.completed && styles.statusDone]} />
        <Text style={[styles.taskText, item.completed && styles.taskTextDone]}>
          {item.title}
        </Text>
      </Pressable>

      <Pressable
        style={styles.deleteButton}
        onPress={() => deleteTask.mutate(item.id)}
      >
        <Text style={styles.deleteButtonText}>Delete</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Task List</Text>

      <View style={styles.inputRow}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Новая задача"
          style={styles.input}
        />
        <Pressable style={styles.addButton} onPress={handleAddTask}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <View style={styles.filtersRow}>
        <FilterButton
          label={`All (${totalCount})`}
          active={filter === "all"}
          onPress={() => setFilter("all")}
        />
        <FilterButton
          label={`Active (${activeCount})`}
          active={filter === "active"}
          onPress={() => setFilter("active")}
        />
        <FilterButton
          label={`Done (${completedCount})`}
          active={filter === "completed"}
          onPress={() => setFilter("completed")}
        />
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Нет задач в этом фильтре</Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Всего: {totalCount} · Активных: {activeCount} · Выполненных:{" "}
          {completedCount}
        </Text>

        {completedCount > 0 && (
          <Pressable
            style={styles.clearButton}
            onPress={() => clearCompleted.mutate()}
          >
            <Text style={styles.clearButtonText}>Clear completed</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

type FilterButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function FilterButton({ label, active, onPress }: FilterButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.filterButton, active && styles.filterButtonActive]}
    >
      <Text
        style={[
          styles.filterButtonText,
          active && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  clearButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#fef3c7",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  clearButtonText: {
    color: "#92400e",
    fontWeight: "600",
  },
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 24,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  addButton: {
    marginLeft: 8,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 12,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  filtersRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  filterButton: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  filterButtonActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  filterButtonText: {
    color: "#111827",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  listContent: {
    gap: 10,
    paddingBottom: 20,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 12,
    backgroundColor: "#fafafa",
  },
  taskMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  status: {
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: "#d1d5db",
  },
  statusDone: {
    backgroundColor: "#22c55e",
  },
  taskText: {
    flex: 1,
    fontSize: 16,
    color: "#111827",
  },
  taskTextDone: {
    textDecorationLine: "line-through",
    color: "#6b7280",
  },
  deleteButton: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  deleteButtonText: {
    color: "#b91c1c",
    fontWeight: "600",
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyStateText: {
    color: "#6b7280",
    fontSize: 16,
  },
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
    marginTop: 8,
  },
  footerText: {
    color: "#6b7280",
    fontSize: 13,
  },
});
