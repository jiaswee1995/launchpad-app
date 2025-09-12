import {Button, Card, Col, Empty, Row, Typography} from 'antd';
import {PlayCircleOutlined} from '@ant-design/icons';

const {Title} = Typography;

// 假数据，可替换为后端或 localStorage
const favorites = [
    {
        id: 'flappy',
        name: 'Flappy Bird',
        cover: '/assets/flappybird.png',
        path: '/game?path=/games/flappybird/index.html',
    },
    {
        id: '2048',
        name: '2048',
        cover: '/assets/2048.jpg',
        path: '/game?path=/games/2048/index.html',
    },
];

const Favorites = () => {
    return (
        <div style={{padding: 16}}>
            <Title level={5}>
                <span role="img" aria-label="heart">❤️</span> 我的最爱
            </Title>

            {favorites.length === 0 ? (
                <Empty description="你还没有收藏任何小游戏"/>
            ) : (
                <Row gutter={[12, 12]}>
                    {favorites.map((game) => (
                        <Col span={12} key={game.id}>
                            <Card
                                hoverable
                                cover={
                                    <img
                                        src={game.cover}
                                        alt={game.name}
                                        style={{height: 140, objectFit: 'cover'}}
                                    />
                                }
                                bodyStyle={{padding: '10px'}}
                                style={{
                                    borderRadius: 10,
                                    overflow: 'hidden',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                }}
                            >
                                <div style={{fontWeight: 500}}>{game.name}</div>
                                <Button
                                    type="primary"
                                    icon={<PlayCircleOutlined/>}
                                    href={game.path}
                                    size="small"
                                    block
                                    style={{marginTop: 8}}
                                >
                                    开始游戏
                                </Button>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </div>
    );
};

export default Favorites;
