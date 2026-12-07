import { useEffect, useState } from "react";
import { HomeworkDisciplineBlock, HomeworkWeekBlock } from "./HomeworkWeekBlock.js";
import type {HomeworkDisciplineBlockProps} from "./HomeworkWeekBlock.js"
import type { HomeworkUI } from "../../types/homework.js";
import { getAllSchedule, toggleHomeworkDone } from "../../lib/api/homework.js";
import { homeworkDtoListToHomeworkUI } from "../../mappers/homework.js";
import { ClickContext } from "./ClickContext.js";
import { Slider } from "../Custom.js";


// const HomeworkDisciplineBlockMock: HomeworkDisciplineBlockProps = {
//     name: "Математический анализ",
//     homeworkList: [
//         {
//             discipline: "Математический анализ",
//             text: "Первое задание",
//             deadline: new Date(),
//             deadlineWeek: 13,
//             lessonType: "seminar",
//             done: false,
//             kind: "regular"
//         },
//         {
//             discipline: "Математический анализ",
//             text: "Второе задание",
//             deadline: new Date(),
//             deadlineWeek: 13,
//             lessonType: "seminar",
//             done: true,
//             kind: "regular"
//         }
//     ]
// }

const filterTypes = new Map<string, string>([["current", "Текущие"], ["past", "Прошедшие"]]);


export function ScreenHomework() {

    const [homeworkList, setHomeworkList] = useState<HomeworkUI[]>([]);
    const [filterState, setFilterState] = useState<string>("current");
    const [filteredHomeworkList, setFilteredHomeworkList] = useState<HomeworkUI[]>([]);

    useEffect(() => {
        getAllSchedule(1).then(data => {
            setHomeworkList(homeworkDtoListToHomeworkUI(data));

            console.log(homeworkDtoListToHomeworkUI(data));
        })
    }, [])

    useEffect(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (filterState === "current")
            setFilteredHomeworkList(homeworkList.filter((value, index, array) => {
                return value.deadline >= today;
            }))
        else if (filterState === "past")
            setFilteredHomeworkList(homeworkList.filter((value, index, array) => {
                return value.deadline < today;
            }))
    }, [homeworkList, filterState])

    // const byWeek = Map.groupBy(homeworkList, (h) => h.deadlineWeek);
    const byWeek = Map.groupBy(filteredHomeworkList, (h) => h.deadlineWeek);
    
    const handleToggleHomeworkClick = (homeworkId: number) => {
        toggleHomeworkDone(homeworkId).then(data => {
            setHomeworkList(homeworkDtoListToHomeworkUI(data));
        })
    }


    return (
        <ClickContext.Provider value = {handleToggleHomeworkClick}>
        <div className="homework-page-content">
            <span className="homework-page-title">Домашние задания</span>
            <div className="homework-viewport">
                {
                    [...byWeek].map(([week, items]) => (
                        <HomeworkWeekBlock key={"week"+week} homeworkList={items}/>
                    ))
                }
            </div>
            <div className="homework-filter">
                <Slider buttonList={filterTypes} state={filterState} setState={setFilterState}/>
            </div>
        </div>
        </ClickContext.Provider>
    );
}