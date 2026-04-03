import React, {Component} from "react";
import {DragDropContext, Droppable, Draggable} from "react-beautiful-dnd";
import {Col, Row, Tag} from "antd";
import styles from './OwnSelect.less'

//初始化数据
const getItems = count =>
    Array.from({length: count}, (v, k) => k).map(k => ({
        id: `item-${k + 1}`,
        content: ` ${k + 1}`
    }));

// 重新记录数组顺序
const reorder = (list, startIndex, endIndex) => {
    const result = Array.from(list);

    const [removed] = result.splice(startIndex, 1);

    result.splice(endIndex, 0, removed);
    return result;
};

const grid = 8;

// 设置样式
const getItemStyle = (isDragging, draggableStyle) => ({
    // some basic styles to make the items look a bit nicer
    userSelect: "none",

    // 拖拽的时候背景变化
    background: "white",

    margin: "0px",

    // styles we need to apply on draggables
    ...draggableStyle
});

const getListStyle = () => ({
    background: 'white',
    width: "100%"
});


export default class OwnSelect extends Component {
    constructor(props) {
        super(props);
        console.log(this.props.dataList)
        this.state = {
            items: this.props.dataList
        };
        this.onDragEnd = this.onDragEnd.bind(this);
    }

    onDragEnd(result) {
        console.log(result)

        if (!result.destination) {
            return;
        }
        const items = reorder(
            this.props.dataList,
            result.source.index,
            result.destination.index
        );

        this.props.changeDataList(items)
    }

    deleteEle = (code) => {
        let temp = this.props.dataList
        console.log(temp)
        let index = -1;
        for (let i = 0; i < temp.length; i++) {
            if (temp[i].value == code) {
                index = i;
            }
        }
        temp.splice(index, 1);
        this.props.changeDataList(temp)
    }

    arrayEq = (a1, a2) => {
        if (a1.length != a2.length) {
            return false
        }
        for (let i = 0; i < a1.length; i++) {
            if (a1[i] != a2[i]) {
                return false
            }
        }
        return true
    }

    getWidthStyle = (length, index) => {


            return index ==0 ? {width: 11.7 + length*2.5 + "%", padding: "0", margin: "0 1px 0 5px"} : {width: 12.2 + length*2.5 + "%", padding: "0"}

    }


    render() {
        return (
            <DragDropContext onDragEnd={this.onDragEnd}>
                <div className="ownSelectDndOutWrap"   onClick={(e) => {
                    if (this.props.isOpen) {
                        e.stopPropagation()
                    }
                }}>
                    <div className="ownSelectDndInnerWrap" >
                        {
                            this.props.dataList.length == 0
                                ? <div style={{padding: "1px"}}>请选择一至三个工作城市</div>
                                : <center className={styles.center}>
                                    <Droppable droppableId="droppable" direction={this.props.direction?this.props.direction:"horizontal"} style={{background: "white"}}>
                                        {(provided, snapshot) => (
                                            <div
                                                //provided.droppableProps应用的相同元素.
                                                {...provided.droppableProps}
                                                // 为了使 droppable 能够正常工作必须 绑定到最高可能的DOM节点中provided.innerRef.
                                                ref={provided.innerRef}
                                                style={getListStyle(snapshot)}
                                            >
                                                <div className="ownSelectDndWrap" style={{display: 'flex', flexWrap: 'wrap'}}>
                                                    {this.props.dataList.map((item, index) => (
                                                        <Draggable key={item.value} draggableId={item.value} index={index}
                                                                   style={{background: "white"}}>
                                                            {(provided, snapshot) => (
                                                                <div
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    {...provided.dragHandleProps}
                                                                    style={getItemStyle(
                                                                        snapshot.isDragging,
                                                                        provided.draggableProps.style
                                                                    )}
                                                                >
                                                                    <Tag closable onClose={() => {
                                                                        this.deleteEle(item.value)
                                                                    }}
                                                                         style={{
                                                                             padding: "2px 8px",
                                                                             fontSize: "14px",
                                                                             margin: "0",
                                                                             borderRadius: "2px",
                                                                             border: 0
                                                                         }} className={styles.changeCur}>
                                                                        {(index + 1) + "." + item.label}
                                                                    </Tag>

                                                                </div>
                                                            )}
                                                        </Draggable>
                                                    ))}
                                                </div>
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </center>
                        }

                    </div>
                </div>
            </DragDropContext>
        );
    }
}
