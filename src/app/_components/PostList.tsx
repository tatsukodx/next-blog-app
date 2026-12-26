import type { Post } from "@/app/_types/Post";
import PostSummary from "@/app/_components/PostSummary";
import { ErrorMessage, Loading } from "@/app/_components/Status";

type Props = {
  posts: Post[] | null | undefined;
  error: string | null;
  emptyText: string;
};

// 記事カードの一覧。読み込み中・失敗・0件の表示もまとめて行う
const PostList: React.FC<Props> = ({ posts, error, emptyText }) => {
  if (error) return <ErrorMessage message={error} />;
  if (!posts) return <Loading />;
  if (posts.length === 0) return <p className="text-mute">{emptyText}</p>;
  return (
    <div className="space-y-4">
      {posts.map((post, i) => (
        <PostSummary key={post.id} post={post} order={i} />
      ))}
    </div>
  );
};

export default PostList;
